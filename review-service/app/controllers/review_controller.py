import traceback

from flask import current_app, jsonify, request, send_file
from werkzeug.utils import secure_filename

from app.exceptions import (
    DuplicateReviewError,
    ProductNotFoundError,
    ProductServiceUnavailableError,
    ReviewNotFoundError,
    ValidationError,
)
from app.schemas.review_schema import validate_create_review, validate_update_review
from app.services import review_service
from app.models import review_model

MAX_PHOTO_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 100 * 1024 * 1024
MAX_PHOTOS = 10
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}


def list_by_product(product_id):
    if product_id < 1:
        return jsonify({
            "message": "Data yang dikirim tidak valid",
            "errors": {"product_id": ["Field product_id harus berupa angka bulat minimal 1"]},
        }), 422
    try:
        data = review_service.get_product_reviews(product_id)
        return jsonify({"message": "Berhasil mengambil review produk", "data": data})
    except Exception as error:
        return _error_response(error, "mengambil review produk")


def show(review_id):
    try:
        review = review_service.get_review(review_id)
        return jsonify({"message": "Berhasil mengambil review", "data": review})
    except ReviewNotFoundError as error:
        return jsonify({"message": str(error)}), 404
    except Exception as error:
        return _error_response(error, "mengambil review")


def show_media(media_id):
    try:
        media = review_model.find_media(media_id)
        if media is None:
            return jsonify({"message": "Media ulasan tidak ditemukan"}), 404
        metadata = media.metadata or {}
        return send_file(
            media,
            mimetype=metadata.get("content_type", "application/octet-stream"),
            download_name=media.filename,
            as_attachment=False,
            conditional=False,
        )
    except Exception as error:
        return _error_response(error, "mengambil media ulasan")


def store():
    uploaded_media = []
    try:
        if request.mimetype == "multipart/form-data":
            payload = request.form.to_dict()
            for field in ("product_id", "user_id", "rating"):
                value = payload.get(field)
                if isinstance(value, str) and value.isdecimal():
                    payload[field] = int(value)
        else:
            payload = request.get_json(silent=True)

        authenticated_user_id = request.headers.get("X-User-Id")
        if authenticated_user_id is not None:
            if not authenticated_user_id.isdecimal():
                raise ValidationError({
                    "user_id": ["Identitas pengguna dari gateway tidak valid"],
                })
            payload = dict(payload or {})
            payload["user_id"] = int(authenticated_user_id)

        data = validate_create_review(payload)
        media_files = _validate_media_files()
        for media_file, _media_type in media_files:
            filename = secure_filename(media_file.filename) or "review-media"
            uploaded_media.append(review_model.store_media(
                media_file.stream,
                filename,
                media_file.mimetype,
            ))
        if uploaded_media:
            data["media"] = uploaded_media

        review = review_service.create_review(data)
        return jsonify({"message": "Review berhasil dibuat", "data": review}), 201
    except ValidationError as error:
        _cleanup_uploaded_media(uploaded_media)
        return _validation_response(error)
    except ProductNotFoundError as error:
        _cleanup_uploaded_media(uploaded_media)
        return jsonify({
            "message": "Data yang dikirim tidak valid",
            "errors": {"product_id": [str(error)]},
        }), 422
    except ProductServiceUnavailableError as error:
        _cleanup_uploaded_media(uploaded_media)
        return _unavailable_response(error)
    except DuplicateReviewError as error:
        _cleanup_uploaded_media(uploaded_media)
        return jsonify({"message": str(error)}), 409
    except Exception as error:
        _cleanup_uploaded_media(uploaded_media)
        return _error_response(error, "membuat review")


def update(review_id):
    try:
        data = validate_update_review(request.get_json(silent=True))
        review = review_service.update_review(review_id, data)
        return jsonify({"message": "Review berhasil diperbarui", "data": review})
    except ValidationError as error:
        return _validation_response(error)
    except ReviewNotFoundError as error:
        return jsonify({"message": str(error)}), 404
    except Exception as error:
        return _error_response(error, "memperbarui review")


def destroy(review_id):
    try:
        review_service.delete_review(review_id)
        return jsonify({"message": "Review berhasil dihapus"})
    except ReviewNotFoundError as error:
        return jsonify({"message": str(error)}), 404
    except Exception as error:
        return _error_response(error, "menghapus review")


def _validation_response(error):
    return jsonify({"message": str(error), "errors": error.errors}), 422


def _validate_media_files():
    photos = [file for file in request.files.getlist("photos") if file.filename]
    videos = [file for file in request.files.getlist("videos") if file.filename]
    errors = {}
    if len(photos) > MAX_PHOTOS:
        errors["photos"] = [f"Maksimal {MAX_PHOTOS} foto untuk satu ulasan"]
    if len(videos) > 1:
        errors["videos"] = ["Maksimal satu video untuk satu ulasan"]

    media_files = []
    for field, files, allowed_types, max_size, label in (
        ("photos", photos, ALLOWED_IMAGE_TYPES, MAX_PHOTO_BYTES, "Foto"),
        ("videos", videos, ALLOWED_VIDEO_TYPES, MAX_VIDEO_BYTES, "Video"),
    ):
        for media_file in files:
            if media_file.mimetype not in allowed_types:
                errors[field] = [f"Format {label.lower()} tidak didukung"]
                continue
            media_file.stream.seek(0, 2)
            size = media_file.stream.tell()
            media_file.stream.seek(0)
            if size > max_size:
                errors[field] = [f"Ukuran {label.lower()} maksimal {max_size // (1024 * 1024)} MB"]
                continue
            media_files.append((media_file, "video" if field == "videos" else "image"))

    if errors:
        raise ValidationError(errors)
    return media_files


def _cleanup_uploaded_media(media):
    for item in media:
        try:
            review_model.delete_media_file(item["file_id"])
        except Exception:
            current_app.logger.exception("Gagal membersihkan media ulasan yang tidak tersimpan")


def _unavailable_response(error):
    current_app.logger.warning(
        "Product service bermasalah: %s (penyebab: %s)",
        error,
        error.__cause__,
    )
    body = {"message": "Product service tidak dapat dihubungi, coba lagi nanti"}
    if current_app.debug:
        body["error"] = str(error)
        body["cause"] = str(error.__cause__) if error.__cause__ else None
    return jsonify(body), 503


def _error_response(error, action):
    current_app.logger.exception("Gagal %s", action)
    body = {"message": f"Gagal {action}"}
    if current_app.debug:
        frame = traceback.extract_tb(error.__traceback__)[-1]
        body["error"] = str(error)
        body["location"] = f"{frame.filename}:{frame.lineno}"
    return jsonify(body), 500

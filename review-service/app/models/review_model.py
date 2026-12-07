from bson import ObjectId
from gridfs.errors import NoFile
from pymongo import DESCENDING, ReturnDocument

from app.database import get_collection, get_media_bucket


def _serialize(document):
    if document is None:
        return None
    return {
        "id": str(document["_id"]),
        "product_id": document["product_id"],
        "user_id": document["user_id"],
        "rating": document["rating"],
        "comment": document["comment"],
        "media": [
            {
                "id": str(media["file_id"]),
                "type": media["type"],
                "name": media["name"],
            }
            for media in document.get("media", [])
        ],
        "created_at": document["created_at"].isoformat(),
        "updated_at": document["updated_at"].isoformat(),
    }


def find_by_product(product_id):
    cursor = get_collection().find({"product_id": product_id}).sort(
        [("created_at", DESCENDING), ("_id", DESCENDING)]
    )
    return [_serialize(document) for document in cursor]


def find_by_id(object_id):
    return _serialize(get_collection().find_one({"_id": object_id}))


def insert(document):
    result = get_collection().insert_one(document)
    return find_by_id(result.inserted_id)


def store_media(file_stream, filename, content_type):
    file_id = get_media_bucket().upload_from_stream(
        filename,
        file_stream,
        metadata={"content_type": content_type},
    )
    return {
        "file_id": file_id,
        "type": "video" if content_type.startswith("video/") else "image",
        "name": filename,
    }


def delete_media_file(file_id):
    get_media_bucket().delete(file_id)


def find_media(file_id):
    if not ObjectId.is_valid(file_id):
        return None
    try:
        return get_media_bucket().open_download_stream(ObjectId(file_id))
    except NoFile:
        return None


def update(object_id, fields):
    document = get_collection().find_one_and_update(
        {"_id": object_id},
        {"$set": fields},
        return_document=ReturnDocument.AFTER,
    )
    return _serialize(document)


def delete(object_id):
    review = get_collection().find_one({"_id": object_id})
    if review is None:
        return False
    for media in review.get("media", []):
        get_media_bucket().delete(media["file_id"])
    return get_collection().delete_one({"_id": object_id}).deleted_count > 0


def rating_summary(product_id):
    pipeline = [
        {"$match": {"product_id": product_id}},
        {
            "$group": {
                "_id": None,
                "average": {"$avg": "$rating"},
                "total": {"$sum": 1},
            }
        },
    ]
    result = list(get_collection().aggregate(pipeline))
    if not result or not result[0]["total"]:
        return {"average_rating": 0, "total_reviews": 0}
    return {
        "average_rating": round(result[0]["average"], 2),
        "total_reviews": result[0]["total"],
    }


import { useState } from 'react';
import { createReview } from '../api/reviewApi';
import { describeError } from '../utils/format';

const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
const MAX_PHOTOS = 10;

/**
 * @param {{
 *   productId: string | number,
 *   userId: string | number,
 *   userRole: string,
 *   userName?: string,
 *   onCreated: () => void
 * }} props
 */
export default function ReviewForm({ productId, userId, userRole, userName, onCreated }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [video, setVideo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fileError, setFileError] = useState('');

  /**
   * @param {import('react').FormEvent<HTMLFormElement>} event
   */
  async function handleSubmit(event) {
    event.preventDefault();
    if (fileError) return;
    const form = event.currentTarget;
    setSubmitting(true);
    setError(null);

    try {
      await createReview({
        productId,
        userId,
        rating,
        comment,
        photos,
        video,
      });

      setComment('');
      setPhotos([]);
      setVideo(null);
      form.reset();
      onCreated();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * @param {import('react').ChangeEvent<HTMLTextAreaElement>} event
   */
  function handleCommentChange(event) {
    setComment(event.target.value);
  }

  /**
   * @param {import('react').ChangeEvent<HTMLInputElement>} event
   */
  function handlePhotoChange(event) {
    const selectedPhotos = Array.from(event.target.files ?? []);
    if (selectedPhotos.length > MAX_PHOTOS) {
      setFileError(`Maksimal ${MAX_PHOTOS} foto untuk satu ulasan.`);
      setPhotos([]);
      event.target.value = '';
      return;
    }

    const oversizedPhoto = selectedPhotos.find((photo) => photo.size > MAX_PHOTO_SIZE);
    if (oversizedPhoto) {
      setFileError('Ukuran setiap foto maksimal 10 MB.');
      setPhotos([]);
      event.target.value = '';
      return;
    }

    setFileError('');
    setPhotos(selectedPhotos);
  }

  /**
   * @param {import('react').ChangeEvent<HTMLInputElement>} event
   */
  function handleVideoChange(event) {
    const selectedVideo = event.target.files?.[0] ?? null;
    if (selectedVideo && selectedVideo.size > MAX_VIDEO_SIZE) {
      setFileError('Ukuran video maksimal 100 MB.');
      setVideo(null);
      event.target.value = '';
      return;
    }

    setFileError('');
    setVideo(selectedVideo);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>
        {userRole === 'admin'
          ? `Tulis ulasan sebagai ${userName || 'Admin Toko'}`
          : 'Tulis ulasan produk'}
      </h3>

      <fieldset className="rating-picker">
        <legend>Rating</legend>
        <div className="rating-stars" aria-label="Pilih rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              type="button"
              key={value}
              className={value <= rating ? 'rating-star selected' : 'rating-star'}
              aria-pressed={rating === value}
              aria-label={`${value} bintang`}
              onClick={() => setRating(value)}
            >
              ★
            </button>
          ))}
          <span>{rating} dari 5</span>
        </div>
      </fieldset>

      <label>
        Komentar
        <textarea
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={handleCommentChange}
        />
      </label>

      <label>
        Foto (maksimal 10 MB per foto, hingga 10 foto)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handlePhotoChange}
        />
        {photos.length > 0 && (
          <small className="muted">{photos.length} foto dipilih</small>
        )}
      </label>

      <label>
        Video (maksimal 100 MB)
        <input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={handleVideoChange}
        />
        {video && <small className="muted">{video.name}</small>}
      </label>

      {fileError && (
        <div className="alert alert-error" role="alert">{fileError}</div>
      )}

      {error && (
        <div className="alert alert-error">
          {describeError(error)}
        </div>
      )}

      <button type="submit" disabled={submitting || Boolean(fileError)}>
        {submitting ? 'Mengirim...' : 'Kirim review'}
      </button>
    </form>
  );
}

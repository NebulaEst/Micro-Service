
import { useState } from 'react';
import { createReview } from '../api/reviewApi';
import { describeError } from '../utils/format';

/**
 * @param {{
 *   productId: string | number,
 *   userId: string | number,
 *   onCreated: () => void
 * }} props
 */
export default function ReviewForm({ productId, userId, onCreated }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * @param {import('react').FormEvent<HTMLFormElement>} event
   */
  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await createReview({
        productId,
        userId,
        rating,
        comment,
      });

      setComment('');
      onCreated();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * @param {import('react').ChangeEvent<HTMLSelectElement>} event
   */
  function handleRatingChange(event) {
    setRating(Number(event.target.value));
  }

  /**
   * @param {import('react').ChangeEvent<HTMLTextAreaElement>} event
   */
  function handleCommentChange(event) {
    setComment(event.target.value);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>Tulis review sebagai user {userId}</h3>

      <label>
        Rating
        <select value={rating} onChange={handleRatingChange}>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} bintang
            </option>
          ))}
        </select>
      </label>

      <label>
        Komentar
        <textarea
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={handleCommentChange}
        />
      </label>

      {error && (
        <div className="alert alert-error">
          {describeError(error)}
        </div>
      )}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Mengirim...' : 'Kirim review'}
      </button>
    </form>
  );
}

import { useState } from 'react';
import { createReview } from '../api/reviewApi';
import { describeError } from '../utils/format';

export default function ReviewForm({ productId, userId, onCreated }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await createReview({ productId, userId, rating, comment });
      setComment('');
      onCreated();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>Tulis review sebagai user {userId}</h3>

      <label>
        Rating
        <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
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
          rows="4"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Bagaimana pengalaman Anda?"
        />
      </label>

      {error ? <p className="alert-error">{describeError(error)}</p> : null}

      <button type="submit" className="primary-btn" disabled={submitting}>
        {submitting ? 'Mengirim...' : 'Kirim review'}
      </button>
    </form>
  );
}

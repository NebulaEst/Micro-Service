export default function StarRating({ average = 0, total = 0, compact = false }) {
  if (!total) {
    return <span className="muted">Belum ada ulasan</span>;
  }

  const filled = Math.round(average);

  return (
    <span className={`stars ${compact ? 'stars-compact' : ''}`} title={`${average} dari 5`}>
      {'★'.repeat(filled)}
      {'☆'.repeat(5 - filled)}
      {!compact && (
        <span className="muted">
          {' '}
          {Number(average).toFixed(1)} ({total} ulasan)
        </span>
      )}
    </span>
  );
}

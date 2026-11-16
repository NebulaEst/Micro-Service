export default function AsyncView({ loading, error, onRetry, children }) {
  if (loading) {
    return <p className="muted">Memuat...</p>;
  }

  if (error) {
    return (
      <div className="alert-error">
        <p>{error.message}</p>
        <button type="button" className="secondary-btn" onClick={onRetry}>
          Coba lagi
        </button>
      </div>
    );
  }

  return children;
}

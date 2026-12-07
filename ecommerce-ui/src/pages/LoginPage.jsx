import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { describeError } from '../utils/format';

export default function LoginPage() {
  const { user, signIn, initializationError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await signIn(username, password);
      navigate(location.state?.from?.pathname ?? '/', { replace: true });
    } catch (loginError) {
      setError(loginError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <form className="form login-form" onSubmit={handleSubmit}>
        <span className="section-kicker">Selamat datang kembali</span>
        <h1>Masuk ke TechVerse</h1>
        <p className="muted">Masuk untuk melihat keranjang dan melanjutkan belanja.</p>

        {initializationError && (
          <p className="alert alert-error" role="status">
            Sesi sebelumnya tidak dapat diperiksa: {describeError(initializationError)}
          </p>
        )}
        {error && (
          <div className="alert alert-error login-error-notification" role="alert" aria-live="assertive">
            <strong>Login gagal</strong>
            <span>
              {error.status === 401
                ? 'Username atau password salah. Periksa kembali lalu coba lagi.'
                : describeError(error)}
            </span>
          </div>
        )}

        <label>
          Username
          <input
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit" className="button button-red" disabled={submitting}>
          {submitting ? 'Memeriksa...' : 'Masuk'}
        </button>
        <Link to="/" className="login-back-link">Kembali ke toko</Link>
      </form>
    </section>
  );
}

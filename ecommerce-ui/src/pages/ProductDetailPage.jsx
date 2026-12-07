import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductDetail } from '../api/aggregate';
import { addToCart } from '../api/cartApi';
import { API_BASE_URL } from '../api/http';
import AsyncView from '../components/AsyncView';
import ProductArtwork from '../components/ProductArtwork';
import ReviewForm from '../components/ReviewForm';
import StarRating from '../components/StarRating';
import { useAsync } from '../hooks/useAsync';
import { describeError, formatRupiah } from '../utils/format';
import { getProductCategory } from '../utils/productCatalog';

/**
 * @param {{
 *   userId: number | undefined,
 *   userRole: string | undefined,
 *   userName: string | undefined,
 *   onCartChange: () => void
 * }} props
 */
export default function ProductDetailPage({ userId, userRole, userName, onCartChange }) {
  const { id } = useParams();
  const productId = /** @type {string} */ (id);

  const { loading, data, error, reload } = useAsync(
    () => getProductDetail(productId),
    [productId]
  );

  const [quantity, setQuantity] = useState('1');
  const [addingToCart, setAddingToCart] = useState(false);

  /** @type {[{type: 'success' | 'error', text: string} | null, (value: {type: 'success' | 'error', text: string} | null) => void]} */
  const [cartMessage, setCartMessage] = useState(null);

  useEffect(() => {
    if (!cartMessage) return undefined;
    const timer = window.setTimeout(() => setCartMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [cartMessage]);

  async function handleAddToCart() {
    const amount = Number(quantity);
    const stock = Number(data?.product.stock);

    if (!Number.isInteger(amount) || amount < 1) {
      setCartMessage({
        type: 'error',
        text: 'Jumlah harus minimal 1 produk.',
      });
      return;
    }

    if (!Number.isFinite(stock) || stock < 1) {
      setCartMessage({
        type: 'error',
        text: 'Stok produk habis. Produk tidak dapat ditambahkan ke keranjang.',
      });
      return;
    }

    if (amount > stock) {
      setCartMessage({
        type: 'error',
        text: `Jumlah melebihi stok. Maksimal ${stock} produk tersedia.`,
      });
      return;
    }

    setAddingToCart(true);
    try {
      await addToCart(userId, Number(productId), amount);
      onCartChange();

      setCartMessage({
        type: 'success',
        text: 'Produk masuk ke keranjang.',
      });
    } catch (err) {
      setCartMessage({
        type: 'error',
        text: err.status === 409
          ? `Jumlah melebihi stok yang tersedia. ${describeError(err)}`
          : describeError(err),
      });
    } finally {
      setAddingToCart(false);
    }
  }

  /**
   * @param {import('react').ChangeEvent<HTMLInputElement>} event
   */
  function handleQuantityChange(event) {
    const value = event.target.value;
    const stock = Number(data?.product.stock);
    const amount = Number(value);

    if (value === '0') {
      setQuantity(value);
      setCartMessage({
        type: 'error',
        text: 'Jumlah harus minimal 1 produk.',
      });
    } else if (Number.isInteger(amount) && amount > stock) {
      setQuantity(String(Math.max(stock, 0)));
      setCartMessage({
        type: 'error',
        text: `Jumlah dibatasi sampai stok yang tersedia (${Math.max(stock, 0)} produk).`,
      });
    } else {
      setQuantity(value);
      setCartMessage(null);
    }
  }

  return (
    <section className="detail-page">
      <Link to="/" className="back-link">
        &larr; Kembali ke produk
      </Link>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
      >
        {data && (
          <div className="detail-content">
            <article className="detail-product">
              <div className="detail-artwork">
                <ProductArtwork product={data.product} />
                <span className="detail-artwork-tag">
                  {getProductCategory(data.product)}
                </span>
              </div>
              <div className="detail-info">
                <div className="detail-product-heading">
                  <div className="detail-meta">
                    <span className="section-kicker">TechVerse essentials</span>
                    <span className="detail-store-name">TechVerse Store</span>
                  </div>
                  <h1>{data.product.name}</h1>
                  {data.reviews?.summary && (
                    <div className="detail-rating">
                      <StarRating
                        average={data.reviews.summary.average_rating}
                        total={data.reviews.summary.total_reviews}
                      />
                    </div>
                  )}
                  <p className="detail-description">
                    {data.product.description || 'Temukan pengalaman baru dengan teknologi pilihan untuk menemani keseharianmu.'}
                  </p>
                </div>

                <div className="detail-buy-box">
                  <div className="detail-price-row">
                    <span>Harga</span>
                    <p className="price detail-price">
                      {formatRupiah(data.product.price)}
                    </p>
                  </div>
                  <p className={`detail-stock${data.product.stock > 0 ? '' : ' unavailable'}`}>
                    <span className="stock-dot" />
                    {data.product.stock > 0
                      ? `Stok tersedia · ${data.product.stock} unit`
                      : 'Stok sedang habis'}
                  </p>
                  {userId ? (
                    <div className="actions detail-actions">
                      <label className="quantity-control">
                        <span>Jumlah</span>
                        <input
                          type="number"
                          min="1"
                          max={data.product.stock}
                          step="1"
                          value={quantity}
                          aria-label="Jumlah produk"
                          onChange={handleQuantityChange}
                        />
                      </label>
                      <button
                        type="button"
                        className="button button-red"
                        onClick={handleAddToCart}
                        disabled={addingToCart || data.product.stock <= 0}
                      >
                        {addingToCart ? 'Menambahkan...' : 'Tambah ke keranjang'}
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/login"
                      className="button button-red detail-login-button"
                      aria-label="Masuk untuk membeli produk"
                    >
                      Masuk untuk membeli
                    </Link>
                  )}
                </div>

                {cartMessage && (
                  <div
                    className={`floating-notification alert alert-${cartMessage.type}`}
                    role="alert"
                    aria-live="assertive"
                  >
                    <span>{cartMessage.text}</span>
                    <button
                      type="button"
                      aria-label="Tutup notifikasi"
                      onClick={() => setCartMessage(null)}
                    >
                      ×
                    </button>
                  </div>
                )}
                <div className="detail-promise">
                  <span>✓ Detail harga transparan</span>
                  <span>✓ Stok diperbarui di katalog</span>
                </div>
                {userRole === 'admin' && (
                  <Link to="/admin/products" className="detail-admin-link">
                    Kelola produk & stok <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </article>

            <section className="detail-reviews">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">Cerita pelanggan</span>
                  <h2>Ulasan produk</h2>
                </div>
              </div>

              {data.reviews ? (
                data.reviews.reviews.length > 0 ? (
                  <ul className="reviews">
                    {data.reviews.reviews.map((/** @type {{id: string | number, rating: number, comment: string | null, user_id: number, created_at: string, media?: Array<{id: string, type: string, name: string}>}} */ review) => (
                      <li key={review.id}>
                        <div className="review-row">
                          <StarRating average={review.rating} total={1} compact />
                          <small>User {review.user_id}</small>
                        </div>
                        <p>
                          {review.comment || <em>Tanpa komentar</em>}
                        </p>
                        {review.media?.length > 0 && (
                          <div className="review-media">
                            {review.media.map((media) => {
                              const mediaUrl = `${API_BASE_URL}/reviews/media/${encodeURIComponent(media.id)}`;
                              return media.type === 'video' ? (
                                <video
                                  key={media.id}
                                  controls
                                  preload="metadata"
                                  src={mediaUrl}
                                  aria-label={`Video ulasan ${media.name}`}
                                />
                              ) : (
                                <a
                                  key={media.id}
                                  href={mediaUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Lihat foto ulasan ${media.name}`}
                                >
                                  <img src={mediaUrl} alt={`Foto ulasan ${media.name}`} loading="lazy" />
                                </a>
                              );
                            })}
                          </div>
                        )}
                        <small className="muted">
                          {new Date(review.created_at).toLocaleDateString('id-ID')}
                        </small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Belum ada review. Jadilah yang pertama memberi ulasan.</p>
                )
              ) : (
                <p className="alert alert-error">
                  Review tidak dapat dimuat saat ini.
                </p>
              )}

              {userId && (userRole === 'customer' || userRole === 'admin') ? (
                <ReviewForm
                  productId={Number(productId)}
                  userId={userId}
                  userRole={userRole}
                  userName={userName}
                  onCreated={reload}
                />
              ) : (
                <p className="muted">
                  <Link to="/login" className="text-link">Masuk</Link> untuk menulis ulasan.
                </p>
              )}
            </section>
          </div>
        )}
      </AsyncView>
    </section>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductDetail } from '../api/aggregate';
import { addToCart } from '../api/cartApi';
import AsyncView from '../components/AsyncView';
import ProductArtwork from '../components/ProductArtwork';
import ReviewForm from '../components/ReviewForm';
import StarRating from '../components/StarRating';
import { useAsync } from '../hooks/useAsync';
import { describeError, formatRupiah } from '../utils/format';

/**
 * @param {{ userId: number, onCartChange: () => void }} props
 */
export default function ProductDetailPage({ userId, onCartChange }) {
  const { id } = useParams();
  const productId = /** @type {string} */ (id);

  const { loading, data, error, reload } = useAsync(
    () => getProductDetail(productId),
    [productId]
  );

  const [quantity, setQuantity] = useState('1');

  /** @type {[{type: 'success' | 'error', text: string} | null, (value: {type: 'success' | 'error', text: string} | null) => void]} */
  const [cartMessage, setCartMessage] = useState(null);

  async function handleAddToCart() {
    const amount = Math.max(1, Number(quantity) || 1);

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
        text: describeError(err),
      });
    }
  }

  /**
   * @param {import('react').ChangeEvent<HTMLInputElement>} event
   */
  function handleQuantityChange(event) {
    setQuantity(event.target.value);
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
              </div>
              <div className="detail-info">
                <span className="section-kicker">TechVerse essentials</span>
                <h1>{data.product.name}</h1>
                {data.reviews?.summary && (
                  <StarRating
                    average={data.reviews.summary.average_rating}
                    total={data.reviews.summary.total_reviews}
                  />
                )}
                <p className="detail-description">
                  {data.product.description || 'Temukan pengalaman baru dengan teknologi pilihan yang dirancang untuk menemani keseharianmu.'}
                </p>
                <p className="price detail-price">
                  {formatRupiah(data.product.price)}
                </p>
                <p className="detail-stock">
                  <span className="stock-dot" />
                  {data.product.stock > 0 ? `Tersedia · ${data.product.stock} stok` : 'Stok habis'}
                </p>
                <div className="actions">
                  <input
                    type="number"
                    min="1"
                    max={data.product.stock || undefined}
                    value={quantity}
                    aria-label="Jumlah"
                    onChange={handleQuantityChange}
                  />
                  <button
                    type="button"
                    className="button button-red"
                    onClick={handleAddToCart}
                    disabled={data.product.stock <= 0}
                  >
                    Tambah ke keranjang
                  </button>
                </div>
                {cartMessage && (
                  <p className={`alert alert-${cartMessage.type}`}>
                    {cartMessage.text}
                  </p>
                )}
                <div className="detail-promise">
                  <span>✓ Produk pilihan</span>
                  <span>✓ Pengiriman aman</span>
                </div>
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
                    {data.reviews.reviews.map((/** @type {{id: string | number, rating: number, comment: string | null, user_id: number, created_at: string}} */ review) => (
                      <li key={review.id}>
                        <div className="review-row">
                          <StarRating average={review.rating} total={1} compact />
                          <small>User {review.user_id}</small>
                        </div>
                        <p>
                          {review.comment || <em>Tanpa komentar</em>}
                        </p>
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

              <ReviewForm
                productId={Number(productId)}
                userId={userId}
                onCreated={reload}
              />
            </section>
          </div>
        )}
      </AsyncView>
    </section>
  );
}

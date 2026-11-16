import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { addToCart } from '../api/cartApi';
import { getProductDetail } from '../api/aggregate';
import AsyncView from '../components/AsyncView';
import ReviewForm from '../components/ReviewForm';
import StarRating from '../components/StarRating';
import { useAsync } from '../hooks/useAsync';
import { describeError, formatRupiah } from '../utils/format';

export default function ProductDetailPage({ userId }) {
  const { productId } = useParams();
  const [adding, setAdding] = useState(false);
  const [addMessage, setAddMessage] = useState('');

  const { loading, data, error, reload } = useAsync(() => getProductDetail(productId), [productId]);

  async function handleAddToCart() {
    setAdding(true);
    setAddMessage('');

    try {
      await addToCart(userId, Number(productId), 1);
      setAddMessage('Produk berhasil ditambahkan ke keranjang.');
    } catch (err) {
      setAddMessage(describeError(err));
    } finally {
      setAdding(false);
    }
  }

  return (
    <AsyncView loading={loading} error={error} onRetry={reload}>
      {data ? (
        <section className="page-section">
          <div className="detail-layout">
            <div className="card product-hero">
              <div className="product-image-large">
                {data.product?.image ? (
                  <img src={`data:image/png;base64,${data.product.image}`} alt={data.product.name} />
                ) : null}
              </div>

              <div className="detail-body">
                <div className="product-header-row">
                  <div>
                    <p className="eyebrow">Detail produk</p>
                    <h1>{data.product?.name}</h1>
                  </div>
                  <Link className="secondary-btn" to="/">
                    Kembali
                  </Link>
                </div>

                <p className="price large-price">{formatRupiah(data.product?.price)}</p>

                <div className="meta-row">
                  <span className="badge">Stok: {data.product?.stock}</span>
                  {data.product?.rating ? <StarRating average={data.product.rating.average_rating ?? 0} total={data.product.rating.total_reviews ?? 0} /> : null}
                </div>

                <p>{data.product?.description || 'Tidak ada deskripsi produk.'}</p>

                <div className="action-row">
                  <button type="button" className="primary-btn" onClick={handleAddToCart} disabled={adding}>
                    {adding ? 'Menambahkan...' : 'Tambah ke keranjang'}
                  </button>
                </div>

                {addMessage ? <p className="status-message">{addMessage}</p> : null}
              </div>
            </div>

            <div className="review-panel">
              <ReviewForm productId={Number(productId)} userId={userId} onCreated={reload} />
            </div>
          </div>

          <div className="review-list-box">
            <h2>Ulasan pelanggan</h2>
            {data.reviews?.length ? (
              <ul className="review-list">
                {data.reviews.map((review) => (
                  <li key={review.id} className="review-item">
                    <div className="review-header">
                      <strong>User {review.user_id}</strong>
                      <StarRating average={review.rating} total={1} compact />
                    </div>
                    <p>{review.comment || 'Tidak ada komentar.'}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">Belum ada review untuk produk ini.</p>
            )}
          </div>
        </section>
      ) : null}
    </AsyncView>
  );
}

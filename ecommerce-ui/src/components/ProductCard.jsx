import { Link } from 'react-router-dom';
import { formatRupiah } from '../utils/format';
import ProductArtwork from './ProductArtwork';
import StarRating from './StarRating';

/**
 * Menampilkan satu kartu produk.
 *
 * @param {{
 *   product: {
 *     id: string|number,
 *     name: string,
 *     price: string|number,
 *     stock: number,
 *     rating: {
 *       average_rating: number,
 *       total_reviews: number
 *     } | null
 *   }
 * }} props
 */
export default function ProductCard({ product }) {
  const { id, name, price, stock, rating } = product;

  return (
    <article className="product-card">
      <Link to={`/products/${id}`} className="product-card-image">
        <ProductArtwork product={product} />
        <span className="product-stock">
          {stock > 0 ? 'Ready stock' : 'Habis'}
        </span>
      </Link>

      <div className="product-card-body">
        <div className="product-rating">
          {rating ? (
            <StarRating
              average={rating.average_rating}
              total={rating.total_reviews}
            />
          ) : (
            <span className="muted">Produk pilihan</span>
          )}
        </div>

        <h3>
          <Link to={`/products/${id}`}>{name}</Link>
        </h3>

        <div className="product-card-footer">
          <p className="price">{formatRupiah(price)}</p>
          <Link to={`/products/${id}`} className="round-arrow" aria-label={`Lihat ${name}`}>
            ↗
          </Link>
        </div>
      </div>
    </article>
  );
}

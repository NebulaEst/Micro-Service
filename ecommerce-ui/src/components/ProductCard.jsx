import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { formatRupiah } from '../utils/format';

export default function ProductCard({ product }) {
  const { id, name, price, stock, image, rating } = product;

  return (
    <article className="card product-card">
      <div className="product-thumb">
        {image ? <img src={`data:image/png;base64,${image}`} alt={name} /> : null}
      </div>

      <div className="card-body">
        <h3>
          <Link to={`/products/${id}`}>{name}</Link>
        </h3>

        <p className="price">{formatRupiah(price)}</p>
        <p className="muted">Stok: {stock}</p>

        {rating ? (
          <StarRating average={rating.average_rating ?? 0} total={rating.total_reviews ?? 0} />
        ) : (
          <span className="muted">Rating tidak tersedia</span>
        )}
      </div>
    </article>
  );
}

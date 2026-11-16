
import { getProductsWithRating } from '../api/aggregate';
import AsyncView from '../components/AsyncView';
import ProductCard from '../components/ProductCard';
import { useAsync } from '../hooks/useAsync';

/**
 * @typedef {{
 *   id: string | number,
 *   name: string,
 *   price: string | number,
 *   stock: number,
 *   rating: {
 *     average_rating: number,
 *     total_reviews: number
 *   } | null
 * }} Product
 */

export default function ProductListPage() {
  const { loading, data, error, reload } = useAsync(getProductsWithRating);

  return (
    <section>
      <h1>Produk</h1>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
      >
        {data && (
          <div className="grid">
            {data.map((/** @type {Product} */ product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </AsyncView>
    </section>
  );
}

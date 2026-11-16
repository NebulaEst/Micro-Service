import { useAsync } from '../hooks/useAsync';
import { getProductsWithRatings } from '../api/aggregate';
import AsyncView from '../components/AsyncView';
import ProductCard from '../components/ProductCard';

export default function ProductListPage() {
  const { loading, data: products, error, reload } = useAsync(() => getProductsWithRatings(), []);

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1>Produk unggulan</h1>
        </div>
      </div>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        <div className="product-grid">
          {products?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </AsyncView>
    </section>
  );
}

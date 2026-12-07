import { useSearchParams } from 'react-router-dom';
import { getProductsWithRating } from '../api/aggregate';
import AsyncView from '../components/AsyncView';
import ProductCard from '../components/ProductCard';
import { useAsync } from '../hooks/useAsync';
import { getProductCategory } from '../utils/productCatalog';

const CATEGORIES = [
  { value: 'Audio', label: 'Audio' },
  { value: 'Smart Home', label: 'Smart Home' },
  { value: 'Wearables', label: 'Wearables' },
  { value: 'Accessories', label: 'Aksesoris' },
];

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, data, error, reload } = useAsync(getProductsWithRating);
  const requestedCategory = searchParams.get('category') ?? 'Semua';
  const selectedCategory = CATEGORIES.some(
    (category) => category.value === requestedCategory
  )
    ? requestedCategory
    : 'Semua';
  const searchTerm = (searchParams.get('search') ?? '')
    .trim()
    .toLocaleLowerCase('id');
  const products = (data ?? []).filter((product) =>
    `${product.name ?? ''} ${product.description ?? ''}`
      .toLocaleLowerCase('id')
      .includes(searchTerm)
  );
  const visibleCategories = selectedCategory === 'Semua'
    ? CATEGORIES
    : CATEGORIES.filter((category) => category.value === selectedCategory);

  function selectCategory(category) {
    const nextParams = new URLSearchParams(searchParams);
    if (category === 'Semua') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', category);
    }
    setSearchParams(nextParams);
  }

  return (
    <section className="catalog-page">
      <div className="section-heading">
        <div>
          <span className="section-kicker">TechVerse collection</span>
          <h1>Katalog produk</h1>
        </div>
        {searchTerm && (
          <span className="section-aside">Hasil untuk “{searchParams.get('search')}”</span>
        )}
      </div>

      <nav className="category-filters catalog-filters" aria-label="Kategori katalog">
        <button
          type="button"
          className={selectedCategory === 'Semua' ? 'filter-chip active' : 'filter-chip'}
          aria-pressed={selectedCategory === 'Semua'}
          onClick={() => selectCategory('Semua')}
        >
          Semua kategori
        </button>
        {CATEGORIES.map((category) => (
          <button
            type="button"
            className={selectedCategory === category.value ? 'filter-chip active' : 'filter-chip'}
            aria-pressed={selectedCategory === category.value}
            key={category.value}
            onClick={() => selectCategory(category.value)}
          >
            {category.label}
          </button>
        ))}
      </nav>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        <div className="catalog-sections">
          {visibleCategories.map((category) => {
            const categoryProducts = products.filter(
              (product) => getProductCategory(product) === category.value
            );

            if (selectedCategory === 'Semua' && categoryProducts.length === 0) {
              return null;
            }

            return (
              <section className="catalog-category" key={category.value}>
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">Kategori</span>
                    <h2>{category.label}</h2>
                  </div>
                  <span className="section-aside">{categoryProducts.length} produk</span>
                </div>
                {categoryProducts.length > 0 ? (
                  <div className="product-grid">
                    {categoryProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                ) : (
                  <p className="muted catalog-empty">Belum ada produk pada kategori ini.</p>
                )}
              </section>
            );
          })}
          {products.length === 0 && (
            <div className="empty-products">
              <span aria-hidden="true">⌕</span>
              <strong>Produk belum ditemukan</strong>
              <p>Coba kata kunci atau kategori yang berbeda.</p>
            </div>
          )}
        </div>
      </AsyncView>
    </section>
  );
}

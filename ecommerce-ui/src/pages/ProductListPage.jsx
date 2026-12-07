
import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { getProductsWithRating } from '../api/aggregate';
import AsyncView from '../components/AsyncView';
import ProductCard from '../components/ProductCard';
import { useAsync } from '../hooks/useAsync';
import { getProductCategory } from '../utils/productCatalog';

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

const CATEGORIES = ['Semua', 'Audio', 'Smart Home', 'Wearables', 'Accessories'];

/**
 * @param {{
 *   searchQuery: string,
 *   category: string,
 *   onCategoryChange: (category: string) => void,
 *   showCollectionOnly: boolean,
 *   onShowCollection: () => void
 * }} props
 */
export default function ProductListPage({
  searchQuery,
  category,
  onCategoryChange,
  showCollectionOnly,
  onShowCollection,
}) {
  const location = useLocation();
  const { loading, data, error, reload } = useAsync(getProductsWithRating);

  useEffect(() => {
    const targetId = showCollectionOnly
      ? 'trending'
      : location.hash === '#offers'
        ? 'offers'
        : null;

    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [category, location.hash, location.pathname, showCollectionOnly]);

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase('id');
  const searchResults = (data ?? []).filter((product) => {
    const searchableText = `${product.name ?? ''} ${product.description ?? ''}`
      .toLocaleLowerCase('id');
    return searchableText.includes(normalizedSearch);
  });
  const filteredProducts = searchResults.filter(
    (product) =>
      category === 'Semua' || getProductCategory(product) === category
  );

  if (normalizedSearch || showCollectionOnly) {
    const visibleProducts = normalizedSearch ? searchResults : filteredProducts;

    return (
      <section className="trending-section search-results" id="trending">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              {normalizedSearch ? 'Hasil pencarian' : 'Koleksi TechVerse'}
            </span>
            <h1>
              {normalizedSearch
                ? `“${searchQuery.trim()}”`
                : category === 'Semua'
                  ? 'Semua produk'
                  : category}
            </h1>
          </div>
          {!loading && !error && (
            <span className="section-aside">
              {normalizedSearch
                ? `${searchResults.length} produk ditemukan`
                : `${filteredProducts.length} produk`}
            </span>
          )}
        </div>

        <AsyncView loading={loading} error={error} onRetry={reload}>
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((/** @type {Product} */ product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-products">
              <span aria-hidden="true">⌕</span>
              <strong>
                {normalizedSearch
                  ? 'Produk belum ditemukan'
                  : 'Belum ada produk di kategori ini'}
              </strong>
              <p>
                {normalizedSearch
                  ? 'Coba kata kunci yang berbeda.'
                  : 'Pilih kategori lain untuk melihat produk.'}
              </p>
            </div>
          )}
        </AsyncView>
      </section>
    );
  }

 return (
   <section className="storefront">
     <section className="hero-banner">
       <div className="hero-copy">
         <span className="hero-kicker">Discover. Shop. Upgrade.</span>
         <h1>
           Teknologi
           <br />
           <span>untuk harimu.</span>
         </h1>
         <p>
           Temukan gadget pilihan yang bikin setiap momen, kerja, dan hiburan
           terasa lebih istimewa.
         </p>
         <div className="hero-actions">
           <a className="button button-red" href="#trending">
             Belanja sekarang <span aria-hidden="true">→</span>
           </a>
           <a className="button button-light" href="#categories">
             Jelajahi kategori
           </a>
         </div>
         <div className="hero-notes">
           <span>✓ Produk pilihan</span>
           <span>✓ Pengiriman seluruh Indonesia</span>
         </div>
       </div>
       <div className="hero-art">
         <div className="hero-red-shape" />
         <img
           src="/products/wireless-earbuds.jpg"
           alt="Pilihan earbuds dan perangkat audio terbaru"
         />
         <div className="new-arrival">
           <span>New</span>
           Arrivals
           <b aria-hidden="true">✦</b>
         </div>
         <span className="hero-caption">Audio for your everyday</span>
       </div>
     </section>

     <nav className="category-tiles" id="categories" aria-label="Pilih kategori">
       {CATEGORIES.slice(1).map((item, index) => (
         <button
           type="button"
           className={`category-tile category-tone-${index + 1}`}
           key={item}
           onClick={() => onCategoryChange(item)}
         >
           <span className="category-icon" aria-hidden="true">
             {['♫', '⌂', '◉', '✣'][index]}
           </span>
           <span>
             <strong>{item}</strong>
             <small>{['Audio pilihan', 'Rumah lebih pintar', 'Temani aktivitas', 'Gadget esensial'][index]}</small>
           </span>
           <span className="category-arrow" aria-hidden="true">↗</span>
         </button>
       ))}
     </nav>

     <section className="trending-section" id="trending">
       <div className="section-heading">
         <div>
           <span className="section-kicker">Pilihan untukmu</span>
           <h2>Produk trending</h2>
         </div>
         <button
           type="button"
           className="text-link collection-link"
           onClick={onShowCollection}
         >
           Lihat koleksi <span aria-hidden="true">→</span>
         </button>
       </div>

       <div className="category-filters" aria-label="Filter kategori">
         {CATEGORIES.map((item) => (
           <button
             type="button"
             key={item}
             className={category === item ? 'filter-chip active' : 'filter-chip'}
             onClick={() => onCategoryChange(item)}
           >
             {item}
           </button>
         ))}
       </div>

       <AsyncView loading={loading} error={error} onRetry={reload}>
         {filteredProducts.length > 0 ? (
           <div className="product-grid">
             {filteredProducts.map((/** @type {Product} */ product) => (
               <ProductCard key={product.id} product={product} />
             ))}
           </div>
         ) : (
           <div className="empty-products">
             <span aria-hidden="true">⌕</span>
             <strong>Produk belum ditemukan</strong>
             <p>Coba kata kunci atau kategori yang berbeda.</p>
             <button
               type="button"
               className="button button-light"
               onClick={() => onCategoryChange('Semua')}
             >
               Tampilkan semua produk
             </button>
           </div>
         )}
       </AsyncView>
     </section>

     <section className="benefit-strip" aria-label="Keunggulan toko">
       <div className="benefit-item">
         <span className="benefit-icon" aria-hidden="true">↗</span>
         <span><strong>Pengiriman aman</strong><small>Ke seluruh Indonesia</small></span>
       </div>
       <div className="benefit-item">
         <span className="benefit-icon" aria-hidden="true">◇</span>
         <span><strong>Belanja nyaman</strong><small>Transaksi mudah dan cepat</small></span>
       </div>
       <div className="benefit-item">
         <span className="benefit-icon" aria-hidden="true">⟳</span>
         <span><strong>Dukungan pelanggan</strong><small>Siap membantu kebutuhanmu</small></span>
       </div>
       <div className="benefit-item">
         <span className="benefit-icon" aria-hidden="true">☆</span>
         <span><strong>Produk pilihan</strong><small>Kualitas untuk harimu</small></span>
       </div>
     </section>

     <section className="inspiration-section">
       <div className="section-heading">
         <div>
           <span className="section-kicker">Temukan favoritmu</span>
           <h2>Upgrade keseharianmu</h2>
         </div>
         <span className="section-aside">Ide kecil, pengalaman baru.</span>
       </div>

       <div className="inspiration-grid">
         <button type="button" className="inspiration-card inspiration-audio" onClick={() => onCategoryChange('Audio')}>
           <img src="/products/headphones.jpg" alt="" loading="lazy" />
           <span><small>Audio</small><strong>Temukan suara favoritmu</strong></span>
           <i aria-hidden="true">↗</i>
         </button>
         <button type="button" className="inspiration-card inspiration-work" onClick={() => onCategoryChange('Accessories')}>
           <img src="/products/monitor.jpg" alt="" loading="lazy" />
           <span><small>Workspace</small><strong>Ruang kerja lebih nyaman</strong></span>
           <i aria-hidden="true">↗</i>
         </button>
         <button type="button" className="inspiration-card inspiration-daily" onClick={() => onCategoryChange('Wearables')}>
           <img src="/products/watch.jpg" alt="" loading="lazy" />
           <span><small>Everyday tech</small><strong>Teknologi untuk setiap hari</strong></span>
           <i aria-hidden="true">↗</i>
         </button>
       </div>
     </section>

     <section className="offer-banner" id="offers">
       <div className="offer-mark" aria-hidden="true">✦</div>
       <div>
         <span className="offer-kicker">Pilihan spesial TechVerse</span>
         <h2>Temukan gadget yang pas untukmu.</h2>
         <p>Jelajahi koleksi dan temukan perangkat favorit berikutnya.</p>
       </div>
       <Link className="button button-light" to="/catalog">
         Lihat produk <span aria-hidden="true">→</span>
       </Link>
     </section>

     <footer className="store-footer">
       <NavLink to="/" className="brand footer-brand">
         <span className="brand-mark" aria-hidden="true">T</span>
         <span><strong>TechVerse</strong><small>Discover. Shop. Upgrade.</small></span>
       </NavLink>
       <p>Teknologi pilihan untuk menemani setiap harimu.</p>
       <span className="footer-copy">© 2026 TechVerse Store</span>
     </footer>
   </section>
 );
}

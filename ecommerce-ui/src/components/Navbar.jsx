import { NavLink, useNavigate } from 'react-router-dom';

/**
 * @param {{
 *   user: { id: number, name: string, role: string } | null,
 *   onLogout: () => void,
 *   searchQuery: string,
 *   onSearchChange: (value: string) => void,
 *   cartCount: number,
 *   cartCountError: boolean,
 *   selectedCategory: string,
 *   onCategorySelect: (category: string) => void,
 *   onProductsSelect: () => void,
 *   onHomeSelect: () => void,
 *   onOffersSelect: () => void
 * }} props
 */
export default function Navbar({
  user,
  onLogout,
  searchQuery,
  onSearchChange,
  cartCount,
  cartCountError,
  selectedCategory,
  onCategorySelect,
  onProductsSelect,
  onHomeSelect,
  onOffersSelect,
}) {
  const navigate = useNavigate();

  function handleLogout() {
    onLogout();
    navigate('/');
  }

  /**
   * @param {import('react').FormEvent<HTMLFormElement>} event
   */
  function handleSearchSubmit(event) {
    event.preventDefault();
    navigate(searchQuery.trim()
      ? `/catalog?search=${encodeURIComponent(searchQuery.trim())}`
      : '/catalog');
  }

  return (
    <header className="site-header">
      <div className="header-main">
        <NavLink
          to="/"
          className="brand"
          aria-label="TechVerse, ke beranda"
          onClick={onHomeSelect}
        >
          <span className="brand-mark" aria-hidden="true">
            T
          </span>
          <span>
            <strong>TechVerse</strong>
            <small>Discover. Shop. Upgrade.</small>
          </span>
        </NavLink>

        <form className="search-box" role="search" onSubmit={handleSearchSubmit}>
          <label className="sr-only" htmlFor="product-search">Cari produk</label>
          <input
            id="product-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari gadget, audio, aksesoris..."
          />
          <button type="submit" className="search-icon" aria-label="Cari produk">
            ⌕
          </button>
        </form>

        <nav className="primary-nav" aria-label="Navigasi utama">
          <NavLink
            to="/"
            end
            className={({ isActive }) => isActive ? 'active' : ''}
            onClick={onHomeSelect}
          >
            Beranda
          </NavLink>
          <NavLink
            to="/catalog"
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            Katalog
          </NavLink>
        </nav>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `cart-icon-link${isActive ? ' active' : ''}${cartCountError ? ' has-error' : ''}`
          }
          aria-label={
            cartCountError
              ? 'Keranjang, jumlah item tidak dapat dimuat'
              : `Keranjang, ${cartCount} item`
          }
          title={
            cartCountError
              ? 'Jumlah keranjang tidak dapat dimuat'
              : `Keranjang (${cartCount} item)`
          }
        >
          <svg
            className="cart-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="10" cy="20" r="1.3" fill="currentColor" />
            <circle cx="18" cy="20" r="1.3" fill="currentColor" />
          </svg>
          {cartCountError ? (
            <span className="cart-count cart-count-error" aria-hidden="true">!</span>
          ) : cartCount > 0 ? (
            <span className="cart-count" aria-hidden="true">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          ) : null}
        </NavLink>

        <div className="account-controls">
          {user ? (
            <>
              <span className="signed-in-user">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
              <button type="button" className="logout-button" onClick={handleLogout}>
                Keluar
              </button>
            </>
          ) : (
            <NavLink to="/login" className="login-link">Masuk</NavLink>
          )}
        </div>
      </div>

      <nav className="category-nav" aria-label="Kategori produk">
        <button
          type="button"
          className={selectedCategory === 'Semua' ? 'active' : ''}
          onClick={onProductsSelect}
        >
          Semua kategori
        </button>
        <button
          type="button"
          className={selectedCategory === 'Audio' ? 'active' : ''}
          onClick={() => onCategorySelect('Audio')}
        >
          Audio
        </button>
        <button
          type="button"
          className={selectedCategory === 'Smart Home' ? 'active' : ''}
          onClick={() => onCategorySelect('Smart Home')}
        >
          Smart Home
        </button>
        <button
          type="button"
          className={selectedCategory === 'Wearables' ? 'active' : ''}
          onClick={() => onCategorySelect('Wearables')}
        >
          Wearables
        </button>
        <button
          type="button"
          className={selectedCategory === 'Accessories' ? 'active' : ''}
          onClick={() => onCategorySelect('Accessories')}
        >
          Aksesoris
        </button>
        <button type="button" onClick={onOffersSelect}>Penawaran</button>
        {user?.role === 'admin' && (
          <NavLink
            to="/admin/products"
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            Admin toko
          </NavLink>
        )}
      </nav>
    </header>
  );
}

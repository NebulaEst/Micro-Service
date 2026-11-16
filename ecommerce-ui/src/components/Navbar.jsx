import { NavLink, useNavigate } from 'react-router-dom';

const USERS = [1, 2, 3, 4, 5];

/**
 * @param {{
 *   userId: number,
 *   onUserChange: (value: number) => void,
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
  userId,
  onUserChange,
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

  /**
   * @param {import('react').ChangeEvent<HTMLSelectElement>} event
   */
  function handleUserChange(event) {
    onUserChange(Number(event.target.value));
  }

  /**
   * @param {import('react').FormEvent<HTMLFormElement>} event
   */
  function handleSearchSubmit(event) {
    event.preventDefault();
    navigate(searchQuery.trim() ? '/#trending' : '/');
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
          <button type="button" onClick={onProductsSelect}>Produk</button>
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

        <label className="user user-select">
          <span className="sr-only">Pilih user</span>
          <select value={userId} onChange={handleUserChange}>
            {USERS.map((id) => (
              <option key={id} value={id}>
                User {id}
              </option>
            ))}
          </select>
        </label>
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
      </nav>
    </header>
  );
}

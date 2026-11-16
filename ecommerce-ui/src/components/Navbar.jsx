import { NavLink } from 'react-router-dom';

export default function Navbar({ userId, onUserChange }) {
  return (
    <header className="topbar">
      <div className="brand-group">
        <NavLink to="/" className="brand">
          Nebula Store
        </NavLink>
      </div>

      <nav className="main-nav" aria-label="Navigasi utama">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Produk
        </NavLink>
        <NavLink to="/cart" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Keranjang
        </NavLink>
      </nav>

      <label className="user-picker">
        User
        <select value={userId} onChange={(event) => onUserChange(Number(event.target.value))}>
          {[1, 2, 3, 4, 5].map((value) => (
            <option key={value} value={value}>
              User {value}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}

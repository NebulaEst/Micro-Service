import { NavLink } from 'react-router-dom';

const USERS = [1, 2, 3, 4, 5];

/**
 * @param {{
 *   userId: number,
 *   onUserChange: (value: number) => void
 * }} props
 */
export default function Navbar({ userId, onUserChange }) {
  /**
   * @param {import('react').ChangeEvent<HTMLSelectElement>} event
   */
  function handleUserChange(event) {
    onUserChange(Number(event.target.value));
  }

  return (
    <header className="navbar">
      <nav>
        <strong>Toko Online</strong>

        <NavLink to="/" end>
          Produk
        </NavLink>

        <NavLink to="/cart">
          Keranjang
        </NavLink>
      </nav>

      <label className="user">
        User ID
        <select value={userId} onChange={handleUserChange}>
          {USERS.map((id) => (
            <option key={id} value={id}>
              User {id}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}

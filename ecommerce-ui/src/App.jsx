import { useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { getCart } from './api/cartApi';
import Navbar from './components/Navbar';
import { useAsync } from './hooks/useAsync';
import CartPage from './pages/CartPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductListPage from './pages/ProductListPage';

export default function App() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(
    () => Number(localStorage.getItem('userId')) || 1
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showCollectionOnly, setShowCollectionOnly] = useState(false);
  const [cartRevision, setCartRevision] = useState(0);
  const { data: cart, error: cartError } = useAsync(
    () => getCart(userId),
    [userId, cartRevision]
  );

  function changeUser(value) {
    setUserId(value);
    localStorage.setItem('userId', String(value));
  }

  function refreshCartCount() {
    setCartRevision((revision) => revision + 1);
  }

  function showCategory(category) {
    setSearchQuery('');
    setSelectedCategory(category);
    setShowCollectionOnly(true);
    navigate('/#trending');
  }

  function showProducts() {
    showCategory('Semua');
  }

  function showHome() {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setShowCollectionOnly(false);
    navigate('/');
  }

  function showOffers() {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setShowCollectionOnly(false);
    navigate('/#offers');
  }

  return (
    <>
      <Navbar
        userId={userId}
        onUserChange={changeUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cart?.total_quantity ?? 0}
        cartCountError={Boolean(cartError)}
        selectedCategory={selectedCategory}
        onCategorySelect={showCategory}
        onProductsSelect={showProducts}
        onHomeSelect={showHome}
        onOffersSelect={showOffers}
      />

      <main className="container">
        <Routes>
          <Route
            path="/"
            element={
              <ProductListPage
                searchQuery={searchQuery}
                category={selectedCategory}
                onCategoryChange={setSelectedCategory}
                showCollectionOnly={showCollectionOnly}
                onShowCollection={showProducts}
              />
            }
          />

          <Route
            path="/products/:id"
            element={
              <ProductDetailPage
                userId={userId}
                onCartChange={refreshCartCount}
              />
            }
          />

          <Route
            path="/cart"
            element={
              <CartPage
                userId={userId}
                onCartChange={refreshCartCount}
              />
            }
          />

          <Route
            path="*"
            element={<p>Halaman tidak ditemukan.</p>}
          />
        </Routes>
      </main>
    </>
  );
}

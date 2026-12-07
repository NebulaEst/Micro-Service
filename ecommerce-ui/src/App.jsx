import { useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { getCart } from './api/cartApi';
import AdminRoute from './auth/AdminRoute';
import { useAuth } from './auth/useAuth';
import Navbar from './components/Navbar';
import { useAsync } from './hooks/useAsync';
import CartPage from './pages/CartPage';
import CatalogPage from './pages/CatalogPage';
import CheckoutSuccessPage from './pages/CheckoutSuccessPage';
import LoginPage from './pages/LoginPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductAdminPage from './pages/ProductAdminPage';
import ProductListPage from './pages/ProductListPage';
import ProtectedRoute from './auth/ProtectedRoute';

export default function App() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const userId = user?.id;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showCollectionOnly, setShowCollectionOnly] = useState(false);
  const [cartRevision, setCartRevision] = useState(0);
  const { data: cart, error: cartError } = useAsync(
    () => userId ? getCart(userId) : Promise.resolve(null),
    [userId, cartRevision]
  );

  function refreshCartCount() {
    setCartRevision((revision) => revision + 1);
  }

  function showCategory(category) {
    setSearchQuery('');
    setSelectedCategory(category);
    setShowCollectionOnly(false);
    navigate(category === 'Semua'
      ? '/catalog'
      : `/catalog?category=${encodeURIComponent(category)}`);
  }

  function showProducts() {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setShowCollectionOnly(false);
    navigate('/catalog');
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
        user={user}
        onLogout={signOut}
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
          <Route path="/catalog" element={<CatalogPage />} />

          <Route
            path="/"
            element={
              <ProductListPage
                searchQuery={searchQuery}
                category={selectedCategory}
                onCategoryChange={showCategory}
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
                userRole={user?.role}
                userName={user?.name}
                onCartChange={refreshCartCount}
              />
            }
          />

          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <ProductAdminPage />
              </AdminRoute>
            }
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage userId={userId} onCartChange={refreshCartCount} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout/success/:orderId"
            element={
              <ProtectedRoute>
                <CheckoutSuccessPage />
              </ProtectedRoute>
            }
          />

          <Route path="/login" element={<LoginPage />} />

          <Route
            path="*"
            element={<p>Halaman tidak ditemukan.</p>}
          />
        </Routes>
      </main>
    </>
  );
}

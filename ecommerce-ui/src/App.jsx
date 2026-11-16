import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import Navbar from './components/Navbar';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';

function App() {
  const [userId, setUserId] = useState(1);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar userId={userId} onUserChange={setUserId} />

        <main className="page-shell">
          <Routes>
            <Route path="/" element={<ProductListPage userId={userId} />} />
            <Route path="/products/:productId" element={<ProductDetailPage userId={userId} />} />
            <Route path="/cart" element={<CartPage userId={userId} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;

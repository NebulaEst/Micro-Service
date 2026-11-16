import { useState } from 'react';
import AsyncView from '../components/AsyncView';
import { getCartDetail } from '../api/aggregate';
import { clearCart, removeCartItem, updateCartItem } from '../api/cartApi';
import { useAsync } from '../hooks/useAsync';
import { formatRupiah } from '../utils/format';

export default function CartPage({ userId }) {
  const { loading, data, error, reload } = useAsync(() => getCartDetail(userId), [userId]);
  const [busyItemId, setBusyItemId] = useState(null);

  async function handleQuantityChange(itemId, quantity) {
    if (quantity <= 0) {
      await handleRemove(itemId);
      return;
    }

    setBusyItemId(itemId);
    try {
      await updateCartItem(itemId, quantity);
      reload();
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleRemove(itemId) {
    setBusyItemId(itemId);
    try {
      await removeCartItem(itemId);
      reload();
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleClear() {
    await clearCart(userId);
    reload();
  }

  const items = data?.items ?? [];
  const totalPrice = data?.totalPrice ?? 0;

  return (
    <AsyncView loading={loading} error={error} onRetry={reload}>
      <section className="page-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Keranjang</p>
            <h1>Belanjaan saya</h1>
          </div>

          {items.length > 0 ? (
            <button type="button" className="secondary-btn" onClick={handleClear}>
              Kosongkan keranjang
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="empty-state">Keranjang masih kosong.</div>
        ) : (
          <div className="cart-layout">
            <div className="cart-list">
              {items.map((item) => (
                <div key={item.id} className="card cart-item">
                  <div className="cart-product-meta">
                    <div className="cart-thumb">
                      {item.product?.image ? (
                        <img src={`data:image/png;base64,${item.product.image}`} alt={item.product?.name} />
                      ) : null}
                    </div>

                    <div>
                      <h3>{item.product?.name ?? 'Produk dihapus'}</h3>
                      <p className="muted">{item.product ? formatRupiah(item.product.price) : 'Produk tidak tersedia'}</p>
                    </div>
                  </div>

                  <div className="cart-actions">
                    <div className="qty-control">
                      <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity - 1)} disabled={busyItemId === item.id}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity + 1)} disabled={busyItemId === item.id}>
                        +
                      </button>
                    </div>

                    <button type="button" className="secondary-btn" onClick={() => handleRemove(item.id)} disabled={busyItemId === item.id}>
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="summary-card">
              <h2>Ringkasan belanja</h2>
              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatRupiah(totalPrice)}</strong>
              </div>
              <button type="button" className="primary-btn wide-btn">
                Checkout
              </button>
            </aside>
          </div>
        )}
      </section>
    </AsyncView>
  );
}

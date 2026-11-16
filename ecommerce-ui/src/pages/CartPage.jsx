import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCartDetail } from '../api/aggregate';
import {
  clearCart,
  removeCartItem,
  updateCartItem,
} from '../api/cartApi';
import { checkout } from '../api/orderApi';
import AsyncView from '../components/AsyncView';
import ProductArtwork from '../components/ProductArtwork';
import { useAsync } from '../hooks/useAsync';
import { describeError, formatRupiah } from '../utils/format';

/**
 * @typedef {{
 *   id: string | number,
 *   quantity: number,
 *   product: {
 *     name: string,
 *     price: string | number
 *   } | null
 * }} CartItem
 */

/**
 * @param {{ userId: number, onCartChange: () => void }} props
 */
export default function CartPage({ userId, onCartChange }) {
  const { loading, data, error, reload } = useAsync(
    () => getCartDetail(userId),
    [userId]
  );

  const [actionError, setActionError] = useState(null);
  const [checkoutError, setCheckoutError] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);

  async function handleCheckout() {
    setCheckingOut(true);
    setCheckoutError(null);
    setCompletedOrder(null);

    try {
      const order = await checkout(userId);
      setCompletedOrder(order);
      reload();
      onCartChange();
    } catch (err) {
      setCheckoutError(err);
    } finally {
      setCheckingOut(false);
    }
  }

  /**
   * @param {() => Promise<unknown>} action
   */
  async function run(action) {
    setActionError(null);

    try {
      await action();
      reload();
      onCartChange();
    } catch (err) {
      setActionError(err);
    }
  }

  return (
    <section className="cart-page">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Belanjaanmu</span>
          <h1>Keranjang</h1>
        </div>
        <span className="cart-user">User {userId}</span>
      </div>

      {actionError && (
        <p className="alert alert-error">
          {describeError(actionError)}
        </p>
      )}

      {checkoutError && (
        <p className="alert alert-error" role="alert">
          Checkout gagal: {describeError(checkoutError)}
        </p>
      )}

      {completedOrder && (
        <div className="alert alert-success checkout-success" role="status">
          <strong>Pesanan #{completedOrder.id} berhasil dibuat.</strong>
          <span>
            Total {formatRupiah(completedOrder.total_amount)} · Status menunggu pembayaran.
          </span>
        </div>
      )}

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
      >
        {data && data.items.length === 0 && (
          <div className="empty-products">
            <span aria-hidden="true">♡</span>
            <strong>Keranjangmu masih kosong</strong>
            <p>Produk pilihanmu akan muncul di sini.</p>
            <Link to="/" className="button button-red">Lihat produk</Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <>
            <div className="cart-layout">
              <div className="cart-items">
                {data.items.map((/** @type {CartItem} */ item) => (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item-art">
                      {item.product && <ProductArtwork product={item.product} />}
                    </div>
                    <div className="cart-item-info">
                      <strong>{item.product ? item.product.name : 'Produk tidak tersedia'}</strong>
                      <span className="muted">
                        {item.product ? formatRupiah(item.product.price) : 'Produk sudah tidak tersedia'}
                      </span>
                      <button
                        type="button"
                        className="remove-link"
                        onClick={() => run(() => removeCartItem(item.id))}
                      >
                        Hapus
                      </button>
                    </div>
                    <div className="cart-quantity">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          run(() => updateCartItem(item.id, item.quantity - 1))
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        onClick={() =>
                          run(() => updateCartItem(item.id, item.quantity + 1))
                        }
                      >
                        +
                      </button>
                    </div>
                    <strong className="cart-subtotal">
                      {item.product
                        ? formatRupiah(Number(item.product.price) * item.quantity)
                        : '-'}
                    </strong>
                  </article>
                ))}
              </div>

              <aside className="cart-summary">
                <h2>Ringkasan pesanan</h2>
                <div className="summary-line">
                  <span>Subtotal</span>
                  <strong>{formatRupiah(data.totalPrice)}</strong>
                </div>
                <div className="summary-line">
                  <span>Pengiriman</span>
                  <span className="muted">Dihitung saat checkout</span>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <strong>{formatRupiah(data.totalPrice)}</strong>
                </div>
                <button
                  type="button"
                  className="button button-red checkout-button"
                  onClick={handleCheckout}
                  disabled={checkingOut || data.items.some((item) => !item.product)}
                >
                  {checkingOut ? 'Memproses pesanan...' : 'Checkout sekarang'}
                </button>
                {data.items.some((item) => !item.product) && (
                  <p className="checkout-hint">
                    Hapus produk yang sudah tidak tersedia sebelum checkout.
                  </p>
                )}
                <button
                  type="button"
                  className="clear-cart-button"
                  onClick={() => run(() => clearCart(userId))}
                >
                  Kosongkan keranjang
                </button>
              </aside>
            </div>
          </>
        )}
      </AsyncView>
    </section>
  );
}

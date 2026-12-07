import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
 *     price: string | number,
 *     stock: number
 *   } | null
 * }} CartItem
 */

/**
 * @param {{ userId: number, onCartChange: () => void }} props
 */
export default function CartPage({ userId, onCartChange }) {
  const navigate = useNavigate();
  const { loading, data, error, reload } = useAsync(
    () => getCartDetail(userId),
    [userId]
  );

  const [actionError, setActionError] = useState(null);
  const [checkoutError, setCheckoutError] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);

  async function handleCheckout() {
    setCheckingOut(true);
    setCheckoutError(null);

    try {
      const order = await checkout(userId);
      onCartChange();
      navigate(`/checkout/success/${encodeURIComponent(order.id)}`);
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

  const stockError =
    checkoutError?.status === 409 &&
    /stok .* tidak mencukupi/i.test(checkoutError.message);
  const stockExceededItems = (data?.items ?? []).filter(
    (item) => item.product && item.quantity > Number(item.product.stock)
  );
  const checkoutBlocked = (data?.items ?? []).some(
    (item) => !item.product || item.quantity > Number(item.product.stock)
  );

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
        <div
          className={`alert ${stockError ? 'alert-warning' : 'alert-error'} checkout-notification`}
          role="alert"
          aria-live="assertive"
        >
          <strong>
            {stockError ? 'Stok melebihi batas ketersediaan' : 'Checkout gagal'}
          </strong>
          <span>{describeError(checkoutError)}</span>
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
                      {item.product && (
                        <span
                          className={item.quantity > Number(item.product.stock)
                            ? 'cart-stock-warning'
                            : 'cart-stock-note'}
                          role={item.quantity > Number(item.product.stock) ? 'status' : undefined}
                        >
                          Stok tersedia: {item.product.stock}
                        </span>
                      )}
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
                      <span key={item.quantity}>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        disabled={!item.product || item.quantity >= Number(item.product.stock)}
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
                  disabled={checkingOut || checkoutBlocked}
                >
                  {checkingOut ? 'Memproses pesanan...' : 'Checkout sekarang'}
                </button>
                {data.items.some((item) => !item.product) && (
                  <p className="checkout-hint">
                    Hapus produk yang sudah tidak tersedia sebelum checkout.
                  </p>
                )}
                {stockExceededItems.length > 0 && (
                  <p className="checkout-hint" role="alert">
                    Kurangi jumlah produk agar tidak melebihi stok yang tersedia.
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

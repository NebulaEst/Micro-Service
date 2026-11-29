import { getCart } from './cartApi';
import { getProduct } from './productApi';
import { getProductReviews } from './reviewApi';
import { request } from './http';

/**
 * @typedef {{ id: string|number, [key: string]: any }} Product
 * @typedef {{ product_id: string|number, quantity: number, [key: string]: any }} CartItem
 */

// Daftar produk beserta ringkasan rating.
/** @returns {Promise<any[]>} */
export async function getProductsWithRating() {
  const response = await request(import.meta.env.VITE_PRODUCT_URL, '/catalog');
  return response.data;
}

// Detail satu produk beserta review-nya.
/**
 * @param {string|number} productId
 */
export async function getProductDetail(productId) {
  const [productResult, reviewResult] = await Promise.allSettled([
    getProduct(productId),
    getProductReviews(productId),
  ]);

  if (productResult.status === 'rejected') {
    throw productResult.reason;
  }

  return {
    product: productResult.value,
    reviews:
      reviewResult.status === 'fulfilled'
        ? reviewResult.value
        : null,
  };
}

// Isi keranjang beserta nama dan harga tiap produk.
/**
 * @param {string|number} userId
 */
export async function getCartDetail(userId) {
  /** @type {{ items: CartItem[] }} */
  const cart = await getCart(userId);

  const items = await Promise.all(
    cart.items.map(async (item) => {
      try {
        const product = await getProduct(item.product_id);
        return { ...item, product };
      } catch {
        return { ...item, product: null };
      }
    }),
  );

  const totalPrice = items.reduce(
    (sum, item) =>
      sum +
      (item.product
        ? Number(item.product.price) * item.quantity
        : 0),
    0,
  );

  return { items, totalPrice };
}

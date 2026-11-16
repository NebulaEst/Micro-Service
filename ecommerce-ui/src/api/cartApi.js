import { request } from './http';

const BASE_URL = import.meta.env.VITE_CART_URL;

export const getCart = (userId) =>
  request(BASE_URL, `/carts/${userId}`).then((res) => res?.data ?? { user_id: userId, items: [], total_quantity: 0 });

export const addToCart = (userId, productId, quantity) =>
  request(BASE_URL, '/carts', {
    method: 'POST',
    body: { user_id: userId, product_id: productId, quantity },
  }).then((res) => res?.data ?? null);

export const updateCartItem = (itemId, quantity) =>
  request(BASE_URL, `/carts/items/${itemId}`, {
    method: 'PUT',
    body: { quantity },
  }).then((res) => res?.data ?? null);

export const removeCartItem = (itemId) =>
  request(BASE_URL, `/carts/items/${itemId}`, { method: 'DELETE' }).then((res) => res ?? null);

export const clearCart = (userId) =>
  request(BASE_URL, `/carts/${userId}`, { method: 'DELETE' }).then((res) => res?.data ?? null);

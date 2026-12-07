import { API_BASE_URL, request } from './http';

/**
 * @param {{ data: any }} response
 */
const unwrapData = (response) => response.data;

/**
 * @param {string|number} userId
 */
export const getCart = (userId) =>
  request(API_BASE_URL, `/carts/${userId}`).then(unwrapData);

/**
 * @param {string|number} userId
 * @param {string|number} productId
 * @param {number} quantity
 */
export const addToCart = (userId, productId, quantity) =>
  request(API_BASE_URL, '/carts', {
    method: 'POST',
    body: {
      user_id: userId,
      product_id: productId,
      quantity,
    },
  }).then(unwrapData);

/**
 * @param {string|number} itemId
 * @param {number} quantity
 */
export const updateCartItem = (itemId, quantity) =>
  request(API_BASE_URL, `/carts/items/${itemId}`, {
    method: 'PUT',
    body: { quantity },
  }).then(unwrapData);

/**
 * @param {string|number} itemId
 */
export const removeCartItem = (itemId) =>
  request(API_BASE_URL, `/carts/items/${itemId}`, {
    method: 'DELETE',
  });

/**
 * @param {string|number} userId
 */
export const clearCart = (userId) =>
  request(API_BASE_URL, `/carts/${userId}`, {
    method: 'DELETE',
  });

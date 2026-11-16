import { request } from './http';

const BASE_URL = import.meta.env.VITE_ORDER_URL;

/**
 * @param {string|number} userId
 */
export const checkout = (userId) =>
  request(BASE_URL, '/orders', {
    method: 'POST',
    body: { user_id: userId },
  }).then((response) => response.data);

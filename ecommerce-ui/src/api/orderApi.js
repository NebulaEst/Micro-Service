import { API_BASE_URL, request } from './http';

/**
 * @param {string|number} userId
 */
export const checkout = (userId) =>
  request(API_BASE_URL, '/orders', {
    method: 'POST',
    body: { user_id: userId },
  }).then((response) => response.data);

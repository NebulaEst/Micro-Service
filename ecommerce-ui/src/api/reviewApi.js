import { request } from './http';

const BASE_URL = import.meta.env.VITE_REVIEW_URL;

/**
 * @param {{ data: any }} response
 */
const unwrapData = (response) => response.data;

/**
 * @param {string|number} productId
 */
export const getProductReviews = (productId) =>
  request(BASE_URL, `/reviews/product/${productId}`).then(unwrapData);

/**
 * @param {{
 *   productId: string|number,
 *   userId: string|number,
 *   rating: number,
 *   comment: string
 * }} review
 */
export const createReview = ({ productId, userId, rating, comment }) =>
  request(BASE_URL, '/reviews', {
    method: 'POST',
    body: {
      product_id: productId,
      user_id: userId,
      rating,
      comment,
    },
  }).then(unwrapData);

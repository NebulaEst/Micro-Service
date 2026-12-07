import { API_BASE_URL, request } from './http';

/**
 * @param {{ data: any }} response
 */
const unwrapData = (response) => response.data;

/**
 * @param {string|number} productId
 */
export const getProductReviews = (productId) =>
  request(API_BASE_URL, `/reviews/product/${productId}`).then(unwrapData);

/**
 * @param {{
 *   productId: string|number,
 *   userId: string|number,
 *   rating: number,
 *   comment: string,
 *   photos?: File[],
 *   video?: File|null
 * }} review
 */
export const createReview = ({ productId, userId, rating, comment, photos = [], video }) => {
  const body = new FormData();
  body.append('product_id', String(productId));
  body.append('user_id', String(userId));
  body.append('rating', String(rating));
  body.append('comment', comment);
  photos.forEach((photo) => body.append('photos', photo));
  if (video) body.append('videos', video);

  return request(API_BASE_URL, '/reviews', {
    method: 'POST',
    body,
  }).then(unwrapData);
};

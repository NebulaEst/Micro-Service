
import { request } from './http';

const BASE_URL = import.meta.env.VITE_PRODUCT_URL;

/**
 * @param {{ data: any }} response
 */
const unwrapData = (response) => response.data;

export const getProducts = () =>
  request(BASE_URL, '/products').then(unwrapData);

/**
 * @param {string|number} id
 */
export const getProduct = (id) =>
  request(BASE_URL, `/products/${id}`).then(unwrapData);


import { API_BASE_URL, request } from './http';

/**
 * @param {{ data: any }} response
 */
const unwrapData = (response) => response.data;

export const getProducts = () =>
  request(API_BASE_URL, '/products').then(unwrapData);

/**
 * @param {string|number} id
 */
export const getProduct = (id) =>
  request(API_BASE_URL, `/products/${id}`).then(unwrapData);

/**
 * @param {{ name: string, description: string, price: number, stock: number, image: string }} product
 */
export const createProduct = (product) =>
  request(API_BASE_URL, '/products', {
    method: 'POST',
    body: product,
  }).then(unwrapData);

/**
 * @param {string|number} id
 * @param {{ name: string, description: string, price: number, stock: number, image: string }} product
 */
export const updateProduct = (id, product) =>
  request(API_BASE_URL, `/products/${id}`, {
    method: 'PUT',
    body: product,
  }).then(unwrapData);

/**
 * @param {string|number} id
 */
export const deleteProduct = (id) =>
  request(API_BASE_URL, `/products/${id}`, {
    method: 'DELETE',
  });

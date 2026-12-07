import { API_BASE_URL, request } from './http';

export async function login(username, password) {
  const response = await request(API_BASE_URL, '/auth/login', {
    method: 'POST',
    body: { username, password },
  });

  return response.data;
}

export async function getCurrentUser() {
  const response = await request(API_BASE_URL, '/auth/me');
  return response.data;
}

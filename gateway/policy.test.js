import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeRequest } from './policy.js';

const customer = { id: 1, role: 'customer' };
const siti = { id: 2, role: 'customer' };
const admin = { id: 3, role: 'admin' };

test('allows public product reads but rejects unauthenticated writes', () => {
  assert.deepEqual(
    authorizeRequest({ method: 'GET', path: '/products/12' }),
    { allowed: true }
  );
  assert.equal(
    authorizeRequest({ method: 'POST', path: '/products' }).status,
    401
  );
});

test('restricts product writes to administrators', () => {
  assert.equal(
    authorizeRequest({
      method: 'POST',
      path: '/products',
      user: customer,
    }).status,
    403
  );
  assert.equal(
    authorizeRequest({
      method: 'POST',
      path: '/products',
      user: admin,
    }).allowed,
    true
  );
});

test('limits cart and order list paths to the authenticated user', () => {
  assert.equal(
    authorizeRequest({
      method: 'GET',
      path: '/carts/2',
      user: customer,
    }).status,
    403
  );
  assert.equal(
    authorizeRequest({
      method: 'GET',
      path: '/orders/user/1',
      user: customer,
    }).allowed,
    true
  );
});

test('applies the same customer permissions to Budi and Siti by user ID', () => {
  for (const [user, otherUserId] of [
    [customer, siti.id],
    [siti, customer.id],
  ]) {
    assert.equal(
      authorizeRequest({
        method: 'GET',
        path: `/carts/${user.id}`,
        user,
      }).allowed,
      true
    );
    assert.equal(
      authorizeRequest({
        method: 'GET',
        path: `/carts/${otherUserId}`,
        user,
      }).status,
      403
    );
    assert.equal(
      authorizeRequest({
        method: 'GET',
        path: `/orders/user/${user.id}`,
        user,
      }).allowed,
      true
    );
    assert.equal(
      authorizeRequest({
        method: 'GET',
        path: `/orders/user/${otherUserId}`,
        user,
      }).status,
      403
    );
    assert.equal(
      authorizeRequest({
        method: 'DELETE',
        path: '/products/12',
        user,
      }).status,
      403
    );

    for (const path of ['/carts', '/reviews', '/orders']) {
      assert.deepEqual(
        authorizeRequest({ method: 'POST', path, user }),
        { allowed: true, setOwner: true }
      );
    }

    assert.deepEqual(
      authorizeRequest({
        method: 'DELETE',
        path: '/carts/items/18',
        user,
      }).resource,
      { type: 'cart-item', id: '18' }
    );
    assert.deepEqual(
      authorizeRequest({
        method: 'PATCH',
        path: '/orders/9/pay',
        user,
      }).resource,
      { type: 'order', id: '9' }
    );
  }
});

test('requires resource ownership checks for item and order identifiers', () => {
  assert.deepEqual(
    authorizeRequest({
      method: 'DELETE',
      path: '/carts/items/18',
      user: customer,
    }).resource,
    { type: 'cart-item', id: '18' }
  );
  assert.deepEqual(
    authorizeRequest({
      method: 'PATCH',
      path: '/orders/9/pay',
      user: customer,
    }).resource,
    { type: 'order', id: '9' }
  );
});

test('denies endpoints without an explicit policy', () => {
  assert.equal(
    authorizeRequest({
      method: 'GET',
      path: '/admin/users',
      user: admin,
    }).status,
    404
  );
});

test('allows public reads of review media', () => {
  assert.deepEqual(
    authorizeRequest({
      method: 'GET',
      path: '/reviews/media/665f1c2e9a1b2c3d4e5f6a7b',
    }),
    { allowed: true }
  );
  assert.equal(
    authorizeRequest({
      method: 'DELETE',
      path: '/reviews/media/665f1c2e9a1b2c3d4e5f6a7b',
      user: customer,
    }).status,
    403
  );
});

test('allows an admin to create product reviews and upload media', () => {
  assert.deepEqual(
    authorizeRequest({
      method: 'POST',
      path: '/reviews',
      user: admin,
    }),
    { allowed: true, setOwner: true }
  );
});

test('allows admins to create, update and delete products', () => {
  for (const [method, path] of [
    ['POST', '/products'],
    ['PUT', '/products/12'],
    ['DELETE', '/products/12'],
  ]) {
    assert.equal(
      authorizeRequest({ method, path, user: admin }).allowed,
      true
    );
  }
});

function denied(status, message) {
  return { allowed: false, status, message };
}

function permitted(extra = {}) {
  return { allowed: true, ...extra };
}

export function authorizeRequest({ method, path, user }) {
  const normalizedPath = path.replace(/\/+$/, '') || '/';
  const verb = method.toUpperCase();
  const isProductRoute = /^\/products(?:\/[^/]+)?$/.test(normalizedPath);
  const isCartRoute =
    normalizedPath === '/carts' ||
    /^\/carts\/\d+$/.test(normalizedPath) ||
    /^\/carts\/items\/\d+$/.test(normalizedPath);
  const isReviewRoute =
    normalizedPath === '/reviews' ||
    /^\/reviews\/[^/]+$/.test(normalizedPath) ||
    /^\/reviews\/media\/[^/]+$/.test(normalizedPath);
  const isOrderRoute =
    normalizedPath === '/orders' ||
    /^\/orders\/user\/\d+$/.test(normalizedPath) ||
    /^\/orders\/\d+(?:\/pay)?$/.test(normalizedPath);

  if (
    verb === 'GET' &&
    (isProductRoute ||
      /^\/reviews\/product\/[^/]+$/.test(normalizedPath) ||
      /^\/reviews\/[^/]+$/.test(normalizedPath) ||
      /^\/reviews\/media\/[^/]+$/.test(normalizedPath))
  ) {
    return permitted();
  }

  if (!isProductRoute && !isCartRoute && !isReviewRoute && !isOrderRoute) {
    return denied(404, 'Endpoint tidak ditemukan');
  }

  if (!user) {
    return denied(401, 'Token autentikasi wajib dikirim');
  }

  if (isProductRoute) {
    return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(verb) &&
      user.role === 'admin'
      ? permitted()
      : denied(403, 'Akses hanya untuk admin');
  }

  if (isCartRoute) {
    if (verb === 'POST' && normalizedPath === '/carts') {
      return permitted({ setOwner: true });
    }

    const cartPath = normalizedPath.match(/^\/carts\/(\d+)$/);
    if (cartPath && ['GET', 'DELETE'].includes(verb)) {
      return Number(cartPath[1]) === Number(user.id)
        ? permitted()
        : denied(403, 'Akses hanya diizinkan untuk keranjang milik Anda');
    }

    const cartItemPath = normalizedPath.match(/^\/carts\/items\/(\d+)$/);
    if (cartItemPath && ['PUT', 'DELETE'].includes(verb)) {
      return user.role === 'admin'
        ? permitted()
        : permitted({ resource: { type: 'cart-item', id: cartItemPath[1] } });
    }
  }

  if (isReviewRoute) {
    if (verb === 'POST' && normalizedPath === '/reviews') {
      return permitted({ setOwner: true });
    }

    const reviewPath = normalizedPath.match(/^\/reviews\/([^/]+)$/);
    if (reviewPath && ['PUT', 'PATCH', 'DELETE'].includes(verb)) {
      return user.role === 'admin'
        ? permitted()
        : permitted({ resource: { type: 'review', id: reviewPath[1] } });
    }
  }

  if (isOrderRoute) {
    if (verb === 'POST' && normalizedPath === '/orders') {
      return permitted({ setOwner: true });
    }

    const orderListPath = normalizedPath.match(/^\/orders\/user\/(\d+)$/);
    if (orderListPath && verb === 'GET') {
      return Number(orderListPath[1]) === Number(user.id)
        ? permitted()
        : denied(403, 'Akses hanya diizinkan untuk pesanan milik Anda');
    }

    const orderPath = normalizedPath.match(/^\/orders\/(\d+)(?:\/pay)?$/);
    if (orderPath && ['GET', 'PATCH'].includes(verb)) {
      return user.role === 'admin'
        ? permitted()
        : permitted({ resource: { type: 'order', id: orderPath[1] } });
    }
  }

  return denied(403, 'Akses ke endpoint ini tidak diizinkan');
}

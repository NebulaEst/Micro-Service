const PRODUCT_IMAGES = {
  audio: '/products/wired-earphones.jpg',
  earbuds: '/products/wireless-earbuds.jpg',
  headphones: '/products/headphones.jpg',
  monitor: '/products/monitor.jpg',
  wearables: '/products/watch.jpg',
};

function getImageForProduct(product) {
  const searchText = `${product.name ?? ''} ${product.description ?? ''}`.toLowerCase();

  if (
    searchText.includes('epz01') ||
    searchText.includes('wireless earbud') ||
    searchText.includes('tws')
  ) {
    return PRODUCT_IMAGES.earbuds;
  }

  if (
    searchText.includes('iem') ||
    searchText.includes('in ear') ||
    searchText.includes('earphone')
  ) {
    return PRODUCT_IMAGES.audio;
  }

  if (searchText.includes('headphone') || searchText.includes('headset')) {
    return PRODUCT_IMAGES.headphones;
  }

  if (searchText.includes('monitor') || searchText.includes('display')) {
    return PRODUCT_IMAGES.monitor;
  }

  if (searchText.includes('watch') || searchText.includes('wearable')) {
    return PRODUCT_IMAGES.wearables;
  }

  if (searchText.includes('earbud')) {
    return PRODUCT_IMAGES.earbuds;
  }

  return PRODUCT_IMAGES.headphones;
}

export function getProductImage(product) {
  if (typeof product.image === 'string' && product.image.length > 500) {
    if (product.image.startsWith('/9j/')) {
      return `data:image/jpeg;base64,${product.image}`;
    }

    if (product.image.startsWith('UklGR')) {
      return `data:image/webp;base64,${product.image}`;
    }

    return `data:image/png;base64,${product.image}`;
  }

  return getImageForProduct(product);
}

export function getProductCategory(product) {
  const searchText = `${product.name ?? ''} ${product.description ?? ''}`.toLowerCase();

  if (
    searchText.includes('audio') ||
    searchText.includes('ear') ||
    searchText.includes('iem') ||
    searchText.includes('headphone') ||
    searchText.includes('headset') ||
    searchText.includes('speaker')
  ) {
    return 'Audio';
  }

  if (searchText.includes('watch') || searchText.includes('wearable')) {
    return 'Wearables';
  }

  if (searchText.includes('home') || searchText.includes('lamp')) {
    return 'Smart Home';
  }

  return 'Accessories';
}

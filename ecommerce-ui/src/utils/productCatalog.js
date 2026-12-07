const PRODUCT_IMAGES = {
  audio: '/products/wired-earphones.jpg',
  earbuds: '/products/wireless-earbuds.jpg',
  headphones: '/products/headphones.jpg',
  monitor: '/products/monitor.jpg',
  wearables: '/products/watch.jpg',
};

const CATALOG_PRODUCT_IMAGES = [
  { match: 'lampu pintar', image: '/products/catalog/smart-bulb.svg' },
  { match: 'kamera keamanan', image: '/products/catalog/security-camera.svg' },
  { match: 'smart plug', image: '/products/catalog/smart-plug.svg' },
  { match: 'sensor pintu', image: '/products/catalog/door-sensor.svg' },
  { match: 'speaker asisten', image: '/products/catalog/smart-speaker.svg' },
  { match: 'smartwatch', image: '/products/catalog/smartwatch.svg' },
  { match: 'fitness band', image: '/products/catalog/fitness-band.svg' },
  { match: 'smart ring', image: '/products/catalog/smart-ring.svg' },
  { match: 'gps tracker', image: '/products/catalog/gps-tracker.svg' },
  { match: 'smart scale', image: '/products/catalog/smart-scale.svg' },
  { match: 'usb-c hub', image: '/products/catalog/usb-c-hub.svg' },
  { match: 'stand laptop', image: '/products/catalog/laptop-stand.svg' },
  { match: 'charger gan', image: '/products/catalog/gan-charger.svg' },
  { match: 'keyboard mechanical', image: '/products/catalog/mechanical-keyboard.svg' },
  { match: 'mouse wireless', image: '/products/catalog/wireless-mouse.svg' },
];

function getImageForProduct(product) {
  const searchText = `${product.name ?? ''} ${product.description ?? ''}`.toLowerCase();
  const catalogImage = CATALOG_PRODUCT_IMAGES.find(({ match }) =>
    searchText.includes(match)
  );

  if (catalogImage) {
    return catalogImage.image;
  }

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

  if (searchText.includes('smart home')) {
    return 'Smart Home';
  }

  if (searchText.includes('wearable')) {
    return 'Wearables';
  }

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

  if (searchText.includes('watch')) {
    return 'Wearables';
  }

  if (searchText.includes('home') || searchText.includes('lamp')) {
    return 'Smart Home';
  }

  return 'Accessories';
}

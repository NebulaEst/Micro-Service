import { getProductImage } from '../utils/productCatalog';

/**
 * Selects a real product upload when available, otherwise a local image
 * matched to the product name and description.
 */
export default function ProductArtwork({ product, className = '' }) {
  return (
    <img
      className={className}
      src={getProductImage(product)}
      alt={product.name ? `Foto ${product.name}` : 'Foto produk'}
      loading="lazy"
    />
  );
}

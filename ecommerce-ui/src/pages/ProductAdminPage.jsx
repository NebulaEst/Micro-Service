import { useRef, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../api/productApi';
import AsyncView from '../components/AsyncView';
import ProductArtwork from '../components/ProductArtwork';
import { useAsync } from '../hooks/useAsync';
import { describeError, formatRupiah } from '../utils/format';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '0',
  image: '',
};

function imageDataUrl(image) {
  if (!image) return '';
  if (image.startsWith('/9j/')) return `data:image/jpeg;base64,${image}`;
  if (image.startsWith('UklGR')) return `data:image/webp;base64,${image}`;
  return `data:image/png;base64,${image}`;
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('File gambar tidak dapat dibaca.'));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProductAdminPage() {
  const { loading, data, error, reload } = useAsync(getProducts);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imagePreview, setImagePreview] = useState('');
  const [imageError, setImageError] = useState('');
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const imageInputRef = useRef(null);

  function resetForm() {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setImagePreview('');
    setImageError('');
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  function startEditing(product) {
    setEditingProduct(product);
    setForm({
      name: product.name ?? '',
      description: product.description ?? '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? 0),
      image: product.image ?? '',
    });
    setImagePreview(product.image?.length > 500 ? imageDataUrl(product.image) : '');
    setImageError('');
    setActionError(null);
    setSuccessMessage('');
    if (imageInputRef.current) imageInputRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setImageError('Format gambar harus JPEG, PNG, WebP, atau GIF.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('Ukuran gambar maksimal 2 MB.');
      event.target.value = '';
      return;
    }

    try {
      const dataUrl = await readImage(file);
      setForm((current) => ({
        ...current,
        image: dataUrl.slice(dataUrl.indexOf(',') + 1),
      }));
      setImagePreview(dataUrl);
      setImageError('');
    } catch (readError) {
      setImageError(describeError(readError));
      event.target.value = '';
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setActionError(null);
    setSuccessMessage('');

    if (imageError) {
      return;
    }
    if (!form.image) {
      setImageError('Gambar produk wajib dipilih.');
      return;
    }
    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      setActionError(new Error('Stok harus berupa bilangan bulat nol atau lebih.'));
      return;
    }
    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setActionError(new Error('Harga harus berupa angka nol atau lebih.'));
      return;
    }

    setSaving(true);
    try {
      const product = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image,
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, product);
        setSuccessMessage('Produk berhasil diperbarui.');
      } else {
        await createProduct(product);
        setSuccessMessage('Produk berhasil ditambahkan.');
      }

      resetForm();
      await reload();
    } catch (saveError) {
      setActionError(saveError);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return;

    setActionError(null);
    setSuccessMessage('');
    try {
      await deleteProduct(product.id);
      if (editingProduct?.id === product.id) resetForm();
      setSuccessMessage('Produk berhasil dihapus.');
      await reload();
    } catch (deleteError) {
      setActionError(deleteError);
    }
  }

  return (
    <section className="admin-products-page">
      <header className="admin-page-heading">
        <div>
          <span className="section-kicker">Panel pengelolaan toko</span>
          <h1>Kelola produk & stok</h1>
          <p>Tambah produk, perbarui gambar dan stok, atau hapus produk dari katalog.</p>
        </div>
        <span className="admin-badge">Admin Toko</span>
      </header>

      <form className="form admin-product-form" onSubmit={handleSubmit}>
        <h2>{editingProduct ? 'Perbarui produk' : 'Tambah produk baru'}</h2>
        <label>
          Nama produk
          <input
            type="text"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            maxLength={255}
            required
          />
        </label>
        <label>
          Deskripsi
          <textarea
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <div className="admin-form-row">
          <label>
            Harga (Rp)
            <input
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
              required
            />
          </label>
          <label>
            Stok
            <input
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(event) => setForm({ ...form, stock: event.target.value })}
              required
            />
          </label>
        </div>
        <label>
          Gambar produk (maksimal 2 MB)
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
          />
        </label>
        {imagePreview && (
          <img className="admin-image-preview" src={imagePreview} alt="Pratinjau produk" />
        )}
        {!imagePreview && editingProduct && (
          <div className="admin-image-preview">
            <ProductArtwork product={editingProduct} />
          </div>
        )}
        {imageError && <p className="alert alert-error" role="alert">{imageError}</p>}
        {actionError && (
          <p className="alert alert-error" role="alert">{describeError(actionError)}</p>
        )}
        {successMessage && (
          <p className="alert alert-success" role="status">{successMessage}</p>
        )}
        <div className="admin-form-actions">
          <button type="submit" className="button button-red" disabled={saving}>
            {saving ? 'Menyimpan...' : editingProduct ? 'Simpan perubahan' : 'Tambah produk'}
          </button>
          {editingProduct && (
            <button type="button" className="button button-light" onClick={resetForm}>
              Batal
            </button>
          )}
        </div>
      </form>

      <section className="admin-inventory">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Inventaris</span>
            <h2>Daftar produk</h2>
          </div>
          {!loading && !error && (
            <span className="section-aside">{data?.length ?? 0} produk</span>
          )}
        </div>
        <AsyncView loading={loading} error={error} onRetry={reload}>
          <div className="admin-product-list">
            {(data ?? []).map((product) => (
              <article className="admin-product-row" key={product.id}>
                <div className="admin-product-image">
                  <ProductArtwork product={product} />
                </div>
                <div className="admin-product-details">
                  <strong>{product.name}</strong>
                  <span>{formatRupiah(product.price)}</span>
                  <span className={Number(product.stock) > 0 ? 'inventory-stock' : 'inventory-stock sold-out'}>
                    Stok: {product.stock}
                  </span>
                </div>
                <div className="admin-product-actions">
                  <button type="button" className="button button-light" onClick={() => startEditing(product)}>
                    Ubah
                  </button>
                  <button type="button" className="admin-delete-button" onClick={() => handleDelete(product)}>
                    Hapus
                  </button>
                </div>
              </article>
            ))}
            {!loading && !error && data?.length === 0 && (
              <p className="catalog-empty muted">Belum ada produk di katalog.</p>
            )}
          </div>
        </AsyncView>
      </section>
    </section>
  );
}

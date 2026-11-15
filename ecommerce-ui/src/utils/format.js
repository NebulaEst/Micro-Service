
const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/**
 * Mengubah harga menjadi format Rupiah.
 * @param {string|number} value
 * @returns {string}
 */
export const formatRupiah = (value) =>
  rupiah.format(Number(value));

/**
 * Mengubah ApiError menjadi teks yang bisa ditampilkan ke pengguna.
 * @param {{ message: string, errors?: Record<string, string[]> }} error
 * @returns {string}
 */
export function describeError(error) {
  const details = error.errors
    ? Object.values(error.errors).flat()
    : [];

  return details.length
    ? `${error.message}: ${details.join(', ')}`
    : error.message;
}

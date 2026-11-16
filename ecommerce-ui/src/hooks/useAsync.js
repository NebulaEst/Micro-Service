import { useEffect, useState } from 'react';

/**
 * Hook untuk menjalankan fungsi async dan melacak statusnya.
 *
 * @param {() => Promise<any>} asyncFn
 * @param {any[]} deps
 */
export function useAsync(asyncFn, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null });

  const key = `${JSON.stringify(deps)}:${reloadCount}`;

  useEffect(() => {
    let cancelled = false;

    asyncFn()
      .then((data) => {
        if (!cancelled) {
          setResult({ key, data, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({ key, data: null, error });
        }
      });

    // Abaikan hasil permintaan lama.
    return () => {
      cancelled = true;
    };

    // asyncFn sengaja tidak dimasukkan ke dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = result.key !== key;

  return {
    loading,
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    reload: () => setReloadCount((/** @type {number} */ count) => count + 1),
    };
}
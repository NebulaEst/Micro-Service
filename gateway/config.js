
/**
 * config.js
 * Semua angka pengaturan ada di satu tempat,
 * dan bisa diubah lewat environment variable.
 */

function number(name, fallback) {
  const raw = process.env[name]

  if (raw === undefined || raw === '') {
    return fallback
  }

  const value = Number(raw)

  return Number.isFinite(value) ? value : fallback
}

export const config = {
  port: number('PORT', 8080),

  // Alamat service
  services: {
    product: {
      name: 'product-service',
      url: process.env.PRODUCT_URL ?? 'http://localhost:3000',
    },

    cart: {
      name: 'cart-service',
      url: process.env.CART_URL ?? 'http://localhost:3001',
    },

    review: {
      name: 'review-service',
      url: process.env.REVIEW_URL ?? 'http://localhost:3002',
    },

    order: {
      name: 'order-service',
      url: process.env.ORDER_URL ?? 'http://localhost:3003',
    },
  },

  // Batas diam saat request diteruskan oleh proxy (ms).
  proxyTimeoutMs: number('PROXY_TIMEOUT_MS', 3000),

  // Batas retry dan waktu untuk menggabungkan katalog (ms).
  upstreamTimeoutMs: number('UPSTREAM_TIMEOUT_MS', 800),
  catalogBudgetMs: number('CATALOG_BUDGET_MS', 2500),
  catalogMaxRetries: number('CATALOG_MAX_RETRIES', 2),
  retryBaseDelayMs: number('RETRY_BASE_DELAY_MS', 100),
  retryMaxDelayMs: number('RETRY_MAX_DELAY_MS', 400),
  staleMaxMs: number('STALE_MAX_MS', 10 * 60 * 1000),

  circuitFailureThreshold: number('CIRCUIT_FAILURE_THRESHOLD', 5),
  circuitResetMs: number('CIRCUIT_RESET_MS', 10000),
}

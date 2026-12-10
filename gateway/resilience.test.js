import test from 'node:test'
import assert from 'node:assert/strict'

import { CircuitBreaker, CircuitOpenError, CircuitRegistry } from './circuit-breaker.js'
import { createCatalogService } from './catalog.js'
import { UpstreamError } from './failures.js'

const testConfig = {
  services: {
    product: { name: 'product-service', url: 'http://product.test' },
    review: { name: 'review-service', url: 'http://review.test' },
  },
  catalogBudgetMs: 2500,
  catalogMaxRetries: 2,
  retryBaseDelayMs: 100,
  retryMaxDelayMs: 400,
  upstreamTimeoutMs: 800,
  staleMaxMs: 600000,
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

test('circuit opens at the threshold and permits one probe after reset', async () => {
  let time = 0
  const breaker = new CircuitBreaker({
    service: 'product-service',
    failureThreshold: 2,
    resetMs: 1000,
    now: () => time,
  })

  breaker.failure()
  breaker.failure()
  assert.equal(breaker.snapshot().state, 'open')
  assert.throws(() => breaker.acquire(), CircuitOpenError)

  time = 1000
  breaker.acquire()
  assert.equal(breaker.snapshot().state, 'half-open')
  assert.throws(() => breaker.acquire(), CircuitOpenError)

  breaker.success()
  assert.deepEqual(breaker.snapshot(), {
    state: 'closed',
    consecutiveFailures: 0,
    openedAt: null,
    retryAfterMs: 0,
  })
})

test('catalog retries transient GET failures and leaves failed ratings null', async () => {
  const circuits = new CircuitRegistry({ failureThreshold: 10, resetMs: 10000 })
  const attempts = new Map()
  const fetchImpl = async (url) => {
    const key = String(url)
    const count = (attempts.get(key) ?? 0) + 1
    attempts.set(key, count)

    if (key.endsWith('/products')) {
      return count === 1
        ? jsonResponse(503, {})
        : jsonResponse(200, {
            data: [{ id: 1, name: 'Product' }, { id: 2, name: 'Another' }],
          })
    }

    if (key.endsWith('/reviews/product/1')) {
      return jsonResponse(200, {
        data: { summary: { average_rating: 4, total_reviews: 2 } },
      })
    }

    return jsonResponse(500, {})
  }

  const service = createCatalogService({
    config: testConfig,
    circuits,
    fetchImpl,
    sleep: async () => {},
    random: () => 0.5,
  })

  const result = await service.getCatalog()

  assert.equal(attempts.get('http://product.test/products'), 2)
  assert.deepEqual(result.products.map(({ rating }) => rating), [
    { average_rating: 4, total_reviews: 2 },
    null,
  ])
  assert.equal(result.stale, false)
  assert.equal(attempts.get('http://review.test/reviews/product/2'), 1)
})

test('catalog uses cached products only while within the stale limit', async () => {
  let time = 0
  let productAvailable = true
  const circuits = new CircuitRegistry({ failureThreshold: 10, resetMs: 10000 })
  const fetchImpl = async (url) => {
    if (String(url).endsWith('/products')) {
      return productAvailable
        ? jsonResponse(200, { data: [{ id: 1, name: 'Product' }] })
        : jsonResponse(503, {})
    }

    return jsonResponse(200, {
      data: { summary: { average_rating: 5, total_reviews: 1 } },
    })
  }
  const service = createCatalogService({
    config: { ...testConfig, staleMaxMs: 1000 },
    circuits,
    fetchImpl,
    now: () => time,
    sleep: async () => {},
    random: () => 0,
  })

  await service.getCatalog()
  productAvailable = false
  time = 1000

  const stale = await service.getCatalog()
  assert.equal(stale.stale, true)
  assert.equal(stale.staleAgeMs, 1000)
  assert.equal(stale.products[0].name, 'Product')

  time = 1001
  await assert.rejects(service.getCatalog(), UpstreamError)
})

test('HTTP 500 is not retried by catalog requests', async () => {
  let calls = 0
  const service = createCatalogService({
    config: testConfig,
    circuits: new CircuitRegistry(),
    fetchImpl: async () => {
      calls += 1
      return jsonResponse(500, {})
    },
    sleep: async () => {},
    random: () => 0,
  })

  await assert.rejects(service.getCatalog(), UpstreamError)
  assert.equal(calls, 1)
})

test('catalog performs no more than two retries for a transient failure', async () => {
  let calls = 0
  const service = createCatalogService({
    config: testConfig,
    circuits: new CircuitRegistry({ failureThreshold: 10 }),
    fetchImpl: async () => {
      calls += 1
      return jsonResponse(503, {})
    },
    sleep: async () => {},
    random: () => 0,
  })

  await assert.rejects(service.getCatalog(), UpstreamError)
  assert.equal(calls, 3)
})

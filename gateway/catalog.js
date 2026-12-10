import { UpstreamError } from './failures.js'

const RETRYABLE_STATUSES = new Set([408, 429, 502, 503, 504])

function isRetryable(error) {
  return error instanceof UpstreamError && (
    error.code === 'NETWORK' ||
    error.code === 'TIMEOUT' ||
    RETRYABLE_STATUSES.has(error.status)
  )
}

export function createCatalogService({
  config,
  circuits,
  fetchImpl = fetch,
  now = Date.now,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random = Math.random,
}) {
  let cachedCatalog = null

  async function requestJson(service, url, deadline) {
    let lastError

    for (let attempt = 0; attempt <= config.catalogMaxRetries; attempt += 1) {
      const remainingMs = deadline - now()

      if (remainingMs <= 0) {
        break
      }

      try {
        return await circuits.execute(service.name, async () => {
          const controller = new AbortController()
          const timeoutMs = Math.min(config.upstreamTimeoutMs, remainingMs)
          const timer = setTimeout(() => controller.abort(), timeoutMs)

          try {
            const response = await fetchImpl(`${service.url}${url}`, {
              signal: controller.signal,
            })

            if (!response.ok) {
              throw new UpstreamError(`${service.name} returned ${response.status}`, {
                service: service.name,
                status: response.status,
                code: 'HTTP',
              })
            }

            try {
              return await response.json()
            } catch {
              if (controller.signal.aborted) {
                throw new UpstreamError(`${service.name} request timed out`, {
                  service: service.name,
                  code: 'TIMEOUT',
                })
              }

              throw new UpstreamError(`${service.name} returned invalid JSON`, {
                service: service.name,
                code: 'PROTOCOL',
              })
            }
          } catch (error) {
            if (error instanceof UpstreamError) {
              throw error
            }

            throw new UpstreamError(`${service.name} request failed`, {
              service: service.name,
              code: controller.signal.aborted ? 'TIMEOUT' : 'NETWORK',
            })
          } finally {
            clearTimeout(timer)
          }
        })
      } catch (error) {
        lastError = error

        if (
          attempt >= config.catalogMaxRetries ||
          !isRetryable(error)
        ) {
          break
        }

        const backoffCap = Math.min(
          config.retryMaxDelayMs,
          config.retryBaseDelayMs * (2 ** attempt)
        )
        const delayMs = Math.floor(random() * backoffCap)

        if (delayMs >= deadline - now()) {
          break
        }

        await sleep(delayMs)
      }
    }

    if (lastError) {
      throw lastError
    }

    throw new UpstreamError(`${service.name} exceeded the catalog budget`, {
      service: service.name,
      code: 'TIMEOUT',
    })
  }

  async function getCatalog() {
    const deadline = now() + config.catalogBudgetMs
    const productService = config.services.product

    let products
    let productsFetchedAt

    try {
      const payload = await requestJson(productService, '/products', deadline)

      if (!Array.isArray(payload?.data)) {
        throw new UpstreamError(`${productService.name} returned invalid products`, {
          service: productService.name,
          code: 'PROTOCOL',
        })
      }

      products = payload.data
      productsFetchedAt = now()
    } catch (error) {
      if (!(error instanceof UpstreamError)) {
        throw error
      }

      const cacheAgeMs = cachedCatalog
        ? now() - cachedCatalog.savedAt
        : Infinity

      if (cachedCatalog && cacheAgeMs <= config.staleMaxMs) {
        return {
          products: cachedCatalog.products,
          stale: true,
          staleAgeMs: cacheAgeMs,
        }
      }

      throw error
    }

    const reviewService = config.services.review
    const catalogProducts = await Promise.all(products.map(async (product) => {
      try {
        const payload = await requestJson(
          reviewService,
          `/reviews/product/${encodeURIComponent(product.id)}`,
          deadline
        )
        const summary = payload?.data?.summary

        if (!summary || typeof summary !== 'object') {
          throw new UpstreamError(`${reviewService.name} returned invalid rating`, {
            service: reviewService.name,
            code: 'PROTOCOL',
          })
        }

        return { ...product, rating: summary }
      } catch (error) {
        if (
          error instanceof UpstreamError
        ) {
          return { ...product, rating: null }
        }

        throw error
      }
    }))

    cachedCatalog = {
      products: catalogProducts,
      savedAt: productsFetchedAt,
    }

    return {
      products: catalogProducts,
      stale: false,
      staleAgeMs: 0,
    }
  }

  return { getCatalog }
}

export function createCatalogHandler(catalogService) {
  return async (_req, res, next) => {
    try {
      const result = await catalogService.getCatalog()

      res.set('X-Data-Stale', String(result.stale))

      if (result.stale) {
        res.set('Warning', '110 - "Response is stale"')
      }

      return res.json({
        message: 'Berhasil',
        data: result.products,
        meta: {
          stale: result.stale,
          staleAgeMs: result.staleAgeMs,
        },
      })
    } catch (error) {
      return next(error)
    }
  }
}

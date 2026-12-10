
/**
 * proxy.js
 * Meneruskan request ke satu service,
 * dengan batas waktu dan jawaban error yang rapi.
 */

import { Router } from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { config } from './config.js'
import { circuits } from './circuit-breaker.js'
import { UpstreamError, sendFailure } from './failures.js'

export function serviceProxy({ path, service, forwardIdentity }) {
  const { name, url } = config.services[service]
  const breaker = circuits.get(name)

  const proxy = createProxyMiddleware({
    target: url,
    changeOrigin: true,
    pathFilter: path,
    proxyTimeout: config.proxyTimeoutMs,

    on: {
      proxyReq: forwardIdentity,

      proxyRes: (proxyRes, req) => {
        if (req.circuitSettled) return

        req.circuitSettled = true
        if (proxyRes.statusCode >= 500) {
          breaker.failure()
        } else {
          breaker.success()
        }
      },

      error: (error, req, res) => {
        if (!req.circuitSettled) {
          req.circuitSettled = true
          breaker.failure()
        }

        // Saat timeout, http-proxy memutus koneksi sehingga errornya ECONNRESET.
        // Bedakan dari reset sungguhan lewat lamanya menunggu.
        const waited = Date.now() - req.startedAt

        const timeout =
          error.code === 'ECONNRESET' &&
          waited >= config.proxyTimeoutMs - 50

        const failure = new UpstreamError(
          `${name} ${error.code ?? error.message}`,
          {
            service: name,
            code: timeout ? 'TIMEOUT' : 'NETWORK',
          }
        )

        sendFailure(res, failure)
      },
    },
  })

  const router = Router()

  router.use(path, (req, res, next) => {
    req.startedAt = Date.now()

    try {
      breaker.acquire()
    } catch (error) {
      return sendFailure(res, error)
    }

    next()
  })

  router.use(proxy)

  return router
}

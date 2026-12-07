import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware'
import { currentUser, getAuthenticatedUser, login, requireAuth } from './auth.js'
import { authorizeRequest } from './policy.js'

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET wajib diatur sebelum gateway dijalankan')
}

const PORT = process.env.PORT ?? 8080

const PRODUCT_URL = process.env.PRODUCT_URL ?? 'http://localhost:3000'
const CART_URL = process.env.CART_URL ?? 'http://localhost:3001'
const REVIEW_URL = process.env.REVIEW_URL ?? 'http://localhost:3002'
const ORDER_URL = process.env.ORDER_URL ?? 'http://localhost:3003'

const app = express()
const routes = [
  { path: '/products', target: PRODUCT_URL },
  { path: '/carts', target: CART_URL },
  { path: '/reviews', target: REVIEW_URL },
  { path: '/orders', target: ORDER_URL },
]

app.use(cors())
app.use(express.json({ limit: '3mb' }))

app.post(
  '/auth/login',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Terlalu banyak percobaan login. Coba lagi sebentar.' },
  }),
  login
)
app.get('/auth/me', requireAuth, currentUser)

const serviceUrls = {
  'cart-item': CART_URL,
  review: REVIEW_URL,
  order: ORDER_URL,
}

async function resourceBelongsToUser(resource, user) {
  const serviceUrl = serviceUrls[resource.type]
  const resourceUrl = resource.type === 'cart-item'
    ? `${serviceUrl}/carts/${user.id}`
    : `${serviceUrl}/${resource.type === 'review' ? 'reviews' : 'orders'}/${encodeURIComponent(resource.id)}`
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  let response

  try {
    response = await fetch(resourceUrl, { signal: controller.signal })
  } catch (error) {
    const lookupError = new Error('Tidak dapat memverifikasi kepemilikan data')
    lookupError.statusCode = 502
    lookupError.cause = error
    throw lookupError
  } finally {
    clearTimeout(timeout)
  }

  if (response.status === 404) {
    return false
  }

  if (!response.ok) {
    const lookupError = new Error('Service tidak dapat memverifikasi kepemilikan data')
    lookupError.statusCode = 502
    throw lookupError
  }

  let payload
  try {
    payload = await response.json()
  } catch (error) {
    const lookupError = new Error('Service mengirim respons kepemilikan yang tidak valid')
    lookupError.statusCode = 502
    lookupError.cause = error
    throw lookupError
  }

  if (resource.type === 'cart-item') {
    const items = payload?.data?.items
    if (!Array.isArray(items)) {
      const lookupError = new Error('Format data keranjang tidak valid')
      lookupError.statusCode = 502
      throw lookupError
    }

    return items.some((item) => String(item.id) === String(resource.id))
  }

  const ownerId = payload?.data?.user_id
  if (ownerId === undefined || ownerId === null) {
    const lookupError = new Error('Data kepemilikan tidak tersedia dari service')
    lookupError.statusCode = 502
    throw lookupError
  }

  return Number(ownerId) === Number(user.id)
}

app.use(async (req, res, next) => {
  const route = routes.find(({ path }) =>
    req.path === path || req.path.startsWith(`${path}/`)
  )

  if (!route) {
    return next()
  }

  req.user = getAuthenticatedUser(req)

  const decision = authorizeRequest({
    method: req.method,
    path: req.path,
    user: req.user,
  })

  if (!decision.allowed) {
    return res.status(decision.status).json({ message: decision.message })
  }

  if (decision.resource && req.user.role !== 'admin') {
    try {
      const belongsToUser = await resourceBelongsToUser(
        decision.resource,
        req.user
      )

      if (!belongsToUser) {
        return res.status(403).json({
          message: 'Akses hanya diizinkan untuk data milik Anda',
        })
      }
    } catch (error) {
      return next(error)
    }
  }

  if (decision.setOwner && !req.is('multipart/form-data')) {
    req.body = { ...(req.body ?? {}), user_id: req.user.id }
  }

  delete req.headers.authorization
  delete req.headers['x-user-id']
  delete req.headers['x-user-role']
  if (req.user) {
    req.headers['x-user-id'] = String(req.user.id)
    req.headers['x-user-role'] = req.user.role
  }

  return next()
})

for (const { path, target } of routes) {
  app.use(createProxyMiddleware({
      target,
      changeOrigin: true,
      pathFilter: path,
      on: {
        proxyReq: fixRequestBody,
        error(error, req, res) {
          console.error(`Proxy ${req.url} gagal: ${error.message}`)
          if (res && !res.headersSent) {
            res.status(502).json({ message: 'Service tujuan tidak dapat dihubungi' })
          }
        },
      },
    }))
}

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Body request harus berupa JSON yang valid',
    })
  }

  console.error(error)

  const status = error.statusCode ?? 500
  res.status(status).json({
    message: status === 502
      ? error.message
      : 'Terjadi kesalahan di gateway',
  })
})

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Gateway gagal berjalan: ${error.message}`)
    process.exit(1)
  }

  console.log(`Gateway di http://localhost:${PORT}`)
})
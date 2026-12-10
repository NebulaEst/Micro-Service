
/**
 * failures.js
 * Bentuk error untuk kegagalan service,
 * dan cara mengubahnya menjadi jawaban HTTP.
 */

export class UpstreamError extends Error {
  constructor(
    message,
    {
      service,
      status = 0,
      code = 'NETWORK',
      retryAfterMs,
    } = {}
  ) {
    super(message)

    this.name = 'UpstreamError'
    this.service = service
    this.status = status
    this.code = code
    this.retryAfterMs = retryAfterMs
  }
}

// Mengubah error menjadi status dan pesan untuk client.
// Mengembalikan null kalau error-nya bukan kegagalan service.
export function describeFailure(error) {
  if (error instanceof UpstreamError) {
    const timeout = error.code === 'TIMEOUT'
    const circuitOpen = error.code === 'CIRCUIT_OPEN'
    const upstreamClientError = error.status >= 400 && error.status < 500

    return {
      status: timeout
        ? 504
        : circuitOpen
          ? 503
          : upstreamClientError
            ? error.status
            : 502,
      headers: error.retryAfterMs
        ? { 'Retry-After': String(Math.ceil(error.retryAfterMs / 1000)) }
        : {},
      message: timeout
        ? `${error.service} terlalu lama menjawab`
        : circuitOpen
          ? `${error.service} sementara tidak tersedia`
          : upstreamClientError
            ? `${error.service} menolak permintaan`
            : `${error.service} sedang bermasalah`,
    }
  }

  return null
}

export function sendFailure(res, error) {
  const failure = describeFailure(error)

  if (!failure) {
    return false
  }

  // Kalau jawaban sudah mulai dikirim,
  // status tidak bisa diubah lagi. Tutup saja.
  if (res.headersSent) {
    res.end()
    return true
  }

  res.set(failure.headers).status(failure.status).json({
    message: failure.message,
  })

  return true
}

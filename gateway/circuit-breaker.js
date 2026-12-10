import { config } from './config.js'
import { UpstreamError } from './failures.js'

export class CircuitOpenError extends UpstreamError {
  constructor(service, retryAfterMs) {
    super(`${service} circuit is open`, {
      service,
      code: 'CIRCUIT_OPEN',
      retryAfterMs,
    })
    this.name = 'CircuitOpenError'
  }
}

export class CircuitBreaker {
  constructor({
    service,
    failureThreshold = config.circuitFailureThreshold,
    resetMs = config.circuitResetMs,
    now = Date.now,
  }) {
    this.service = service
    this.failureThreshold = failureThreshold
    this.resetMs = resetMs
    this.now = now
    this.state = 'closed'
    this.consecutiveFailures = 0
    this.openedAt = null
    this.probeInFlight = false
  }

  acquire() {
    if (this.state === 'open') {
      const retryAfterMs = this.resetMs - (this.now() - this.openedAt)

      if (retryAfterMs > 0) {
        throw new CircuitOpenError(this.service, retryAfterMs)
      }

      this.state = 'half-open'
    }

    if (this.state === 'half-open') {
      if (this.probeInFlight) {
        throw new CircuitOpenError(this.service, this.resetMs)
      }

      this.probeInFlight = true
    }
  }

  success() {
    this.state = 'closed'
    this.consecutiveFailures = 0
    this.openedAt = null
    this.probeInFlight = false
  }

  failure() {
    this.probeInFlight = false
    this.consecutiveFailures += 1

    if (
      this.state === 'half-open' ||
      this.consecutiveFailures >= this.failureThreshold
    ) {
      this.state = 'open'
      this.openedAt = this.now()
    }
  }

  async execute(operation) {
    this.acquire()

    try {
      const result = await operation()
      this.success()
      return result
    } catch (error) {
      if (
        error instanceof UpstreamError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        this.success()
      } else if (error instanceof UpstreamError) {
        this.failure()
      } else {
        this.success()
      }

      throw error
    }
  }

  snapshot() {
    return {
      state: this.state,
      consecutiveFailures: this.consecutiveFailures,
      openedAt: this.openedAt,
      retryAfterMs: this.state === 'open'
        ? Math.max(0, this.resetMs - (this.now() - this.openedAt))
        : 0,
    }
  }
}

export class CircuitRegistry {
  constructor(options = {}) {
    this.options = options
    this.breakers = new Map()
  }

  get(service) {
    if (!this.breakers.has(service)) {
      this.breakers.set(
        service,
        new CircuitBreaker({ ...this.options, service })
      )
    }

    return this.breakers.get(service)
  }

  execute(service, operation) {
    return this.get(service).execute(operation)
  }

  snapshot() {
    return Object.fromEntries(
      [...this.breakers.entries()].map(([service, breaker]) => [
        service,
        breaker.snapshot(),
      ])
    )
  }
}

export const circuits = new CircuitRegistry()

for (const service of Object.values(config.services)) {
  circuits.get(service.name)
}

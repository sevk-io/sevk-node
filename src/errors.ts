export interface SevkErrorOptions {
  statusCode?: number
  code?: string
  responseBody?: unknown
  details?: unknown
  fields?: Record<string, string[]>
  cause?: unknown
}

export interface RateLimitErrorOptions extends SevkErrorOptions {
  retryAfter?: number
}

export class SevkError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly responseBody?: unknown
  public readonly details?: unknown
  public readonly fields: Record<string, string[]>

  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause })
    this.name = "SevkError"
    this.statusCode = options.statusCode ?? 0
    this.code = options.code ?? "UNKNOWN_ERROR"
    this.responseBody = options.responseBody
    this.details = options.details
    this.fields = options.fields ?? {}
  }
}

export class BadRequestError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 400, code: options.code ?? "BAD_REQUEST" })
    this.name = "BadRequestError"
  }
}

export class UnauthorizedError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 401, code: options.code ?? "UNAUTHORIZED" })
    this.name = "UnauthorizedError"
  }
}

export class ForbiddenError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 403, code: options.code ?? "FORBIDDEN" })
    this.name = "ForbiddenError"
  }
}

export class NotFoundError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 404, code: options.code ?? "NOT_FOUND" })
    this.name = "NotFoundError"
  }
}

export class ConflictError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 409, code: options.code ?? "CONFLICT" })
    this.name = "ConflictError"
  }
}

export class RateLimitError extends SevkError {
  public readonly retryAfter?: number

  constructor(message: string, options: RateLimitErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 429, code: options.code ?? "TOO_MANY_REQUESTS" })
    this.name = "RateLimitError"
    this.retryAfter = options.retryAfter
  }
}

export class ValidationError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { code: "VALIDATION_ERROR", ...options })
    this.name = "ValidationError"
  }
}

export class InternalServerError extends SevkError {
  constructor(message: string, options: SevkErrorOptions = {}) {
    super(message, { ...options, statusCode: options.statusCode ?? 500, code: options.code ?? "INTERNAL_SERVER_ERROR" })
    this.name = "InternalServerError"
  }
}

const MAX_RETRY_AFTER_SECONDS = 2_147_483_647

function parseRetryAfter(value: string | null | undefined): number | undefined {
  if (value === null || value === undefined) {
    return undefined
  }
  const normalized = value.trim()
  if (!/^\d+$/.test(normalized)) {
    return undefined
  }
  const seconds = Number(normalized)
  return Number.isSafeInteger(seconds) && seconds <= MAX_RETRY_AFTER_SECONDS
    ? seconds
    : undefined
}

function readHeader(
  headers: Headers | Record<string, string>,
  name: string
): string | null {
  if (typeof (headers as Headers).get === "function") {
    return (headers as Headers).get(name)
  }
  const record = headers as Record<string, string>
  return record[name] ?? record[name.toLowerCase()] ?? null
}

export function fromResponse(
  statusCode: number,
  headers: Headers | Record<string, string>,
  body: unknown
): SevkError {
  const payload: Record<string, unknown> =
    body !== null && typeof body === "object" && !Array.isArray(body)
      ? body as Record<string, unknown>
      : {}

  const code =
    typeof payload.code === "string" && payload.code
      ? payload.code
      : "UNKNOWN_ERROR"
  const textMessage =
    typeof body === "string" && body.trim() ? body.trim() : undefined
  const message =
    typeof payload.message === "string" && payload.message
      ? payload.message
      : textMessage || `HTTP ${statusCode}`
  const details = payload.details

  const fields: Record<string, string[]> = {}
  const fieldsRaw = payload.fields
  if (
    fieldsRaw !== null &&
    typeof fieldsRaw === "object" &&
    !Array.isArray(fieldsRaw)
  ) {
    for (const [key, value] of Object.entries(
      fieldsRaw as Record<string, unknown>
    )) {
      fields[String(key)] = Array.isArray(value)
        ? value.map((v) => String(v))
        : [String(value)]
    }
  }

  const options = { statusCode, code, responseBody: body, details, fields }

  switch (statusCode) {
    case 422:
      return new ValidationError(message, options)
    case 400:
      return new BadRequestError(message, options)
    case 401:
      return new UnauthorizedError(message, options)
    case 403:
      return new ForbiddenError(message, options)
    case 404:
      return new NotFoundError(message, options)
    case 409:
      return new ConflictError(message, options)
    case 429:
      return new RateLimitError(message, {
        ...options,
        retryAfter: parseRetryAfter(readHeader(headers, "Retry-After"))
      })
  }

  if (statusCode >= 500) {
    return new InternalServerError(message, options)
  }

  return new SevkError(message, options)
}

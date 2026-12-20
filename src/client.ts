import type { SevkFetch, SevkOptions } from "./client-options"
import { fromResponse, SevkError } from "./errors"
import { parseJson, stringifyJson } from "./lossless-json"
import { VERSION } from "./version"

export class Client {
  readonly #apiKey: string
  readonly #baseUrl: string
  private readonly timeout: number
  private readonly fetch: SevkFetch

  constructor(apiKey: string, options: SevkOptions = {}) {
    this.#apiKey = apiKey
    this.#baseUrl = this.checkedBaseUrl(options.baseUrl ?? "https://api.sevk.io").replace(/\/+$/, "")
    this.timeout = options.timeout ?? 30000
    this.fetch = options.fetch ?? globalThis.fetch
  }

  private checkedBaseUrl(baseUrl: string): string {
    let parsed: URL | undefined

    try {
      parsed = /[\s?#]/.test(baseUrl) ? undefined : new URL(baseUrl)
    } catch {
      parsed = undefined
    }

    if (!parsed || !["http:", "https:"].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) {
      throw new TypeError("Base URL must be an absolute http or https URL")
    }

    return baseUrl
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.#baseUrl}${path}`
    const headers = {
      Authorization: `Bearer ${this.#apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": `sevk-node/${VERSION}`,
      ...options.headers
    }

    const controller = new AbortController()
    let timedOut = false
    const timeoutId = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, this.timeout)

    try {
      const response = await this.fetch(url, {
        ...options,
        redirect: "manual",
        headers,
        signal: controller.signal
      })

      if (!response.ok) {
        const text = await response.text()
        throw fromResponse(response.status, response.headers, this.decodeErrorBody(text))
      }

      const text = await response.text()
      if (!text.trim()) {
        throw new SevkError(
          "Expected a JSON response body but received an empty response",
          { statusCode: response.status, code: "INVALID_RESPONSE", responseBody: text }
        )
      }
      try {
        const data: unknown = parseJson(text)
        if (data === null || typeof data !== "object" || Array.isArray(data)) {
          throw new Error("JSON root is not an object")
        }
        return data as T
      } catch {
        throw new SevkError(
          "Expected a JSON response body but received malformed JSON",
          { statusCode: response.status, code: "INVALID_RESPONSE", responseBody: text }
        )
      }
    } catch (error: unknown) {
      if (error instanceof SevkError) {
        throw error
      }
      if (timedOut && error instanceof Error && error.name === "AbortError") {
        throw new SevkError(`Request timeout after ${this.timeout}ms`, {
          code: "TIMEOUT",
          cause: error
        })
      }
      throw new SevkError(error instanceof Error ? error.message : "Request failed", {
        code: error instanceof Error && error.name === "AbortError" ? "REQUEST_CANCELLED" : "NETWORK_ERROR",
        cause: error
      })
    } finally {
      clearTimeout(timeoutId)
    }
  }

  private decodeErrorBody(text: string): unknown {
    try {
      return parseJson(text)
    } catch {
      return text
    }
  }

  private encodeBody(data: unknown): string | undefined {
    try {
      return stringifyJson(data)
    } catch (cause: unknown) {
      throw new SevkError(
        cause instanceof Error ? cause.message : "Request body cannot be encoded as JSON",
        { code: "SERIALIZATION_ERROR", cause }
      )
    }
  }

  async get<T>(path: string, params?: object): Promise<T> {
    const entries = params
      ? Object.entries(params).filter(
          ([, value]) => value !== undefined && value !== null
        )
      : []
    const queryString = entries.length
      ? "?" +
        new URLSearchParams(
          entries.map(([key, value]) => [
            key,
            Array.isArray(value) ? value.join(",") : String(value)
          ])
        ).toString()
      : ""
    return this.request<T>(`${path}${queryString}`, { method: "GET" })
  }

  async post<T>(
    path: string,
    data?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.request<T>(path, {
      method: "POST",
      body: this.encodeBody(data),
      headers
    })
  }

  async put<T>(path: string, data?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "PUT",
      body: this.encodeBody(data)
    })
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "DELETE" })
  }
}

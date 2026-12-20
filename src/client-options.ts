export type SevkFetch = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>

export interface SevkOptions {
  baseUrl?: string
  timeout?: number
  fetch?: SevkFetch
}

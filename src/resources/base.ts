import { Client } from "../client"

export class BaseResource {
  constructor(protected readonly client: Client) {}

  protected idempotencyHeaders(idempotencyKey?: string): Record<string, string> | undefined {
    if (idempotencyKey === undefined) {
      return undefined
    }

    return { "Idempotency-Key": idempotencyKey }
  }
}

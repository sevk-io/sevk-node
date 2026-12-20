import { BaseResource } from "./base"
import type { SendBatchResponse } from "./batch"
import { toBatchWirePayload, toWirePayload } from "./emails/payload"
import type {
  Email,
  SendEmailBatchOptions,
  SendEmailOptions,
  SendEmailResponse,
  SendOptions,
  UpdateScheduledEmailOptions
} from "./emails/types"
import { path } from "./path"

export class Emails extends BaseResource {
  /** Get an email. */
  async get(id: string): Promise<Email> {
    return this.client.get<Email>(path`/emails/${id}`)
  }

  /** Send an email. */
  async send(
    data: SendEmailOptions,
    options?: SendOptions
  ): Promise<SendEmailResponse> {
    return this.client.post<SendEmailResponse>(
      "/emails",
      toWirePayload(data),
      this.idempotencyHeaders(options?.idempotencyKey)
    )
  }

  /** Reschedule a scheduled email. */
  async update(
    id: string,
    data: UpdateScheduledEmailOptions
  ): Promise<Email> {
    return this.client.put<Email>(path`/emails/${id}`, data)
  }

  /** Cancel a scheduled email. */
  async cancel(id: string): Promise<Email> {
    return this.client.post<Email>(path`/emails/${id}/cancel`)
  }

  /** Send up to 100 emails in one request. */
  async sendBatch(
    data: SendEmailBatchOptions,
    options?: SendOptions
  ): Promise<SendBatchResponse> {
    return this.client.post<SendBatchResponse>(
      "/emails/batch",
      toBatchWirePayload(data),
      this.idempotencyHeaders(options?.idempotencyKey)
    )
  }
}

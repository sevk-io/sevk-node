import { BaseResource } from "./base"
import type { ContactSummary } from "./contacts"

export interface SubscribeOptions {
  email: string
  audienceId?: string
  data?: Record<string, unknown>
}

export type UnsubscribeIdentityOptions =
  | { email: string, contactId?: string }
  | { email?: string, contactId: string }

export interface UnsubscribeAttributionOptions {
  broadcastId?: string
}

export type UnsubscribeOptions = UnsubscribeAttributionOptions & UnsubscribeIdentityOptions

export interface SubscribeResponse {
  changed: boolean
  contact: ContactSummary
  audience: { id: string, name: string } | null
}

export interface UnsubscribeResponse {
  changed: boolean
  contact: ContactSummary
}

export class Subscriptions extends BaseResource {
  /** Subscribe a contact, creating it if it does not exist. */
  async subscribe(data: SubscribeOptions): Promise<SubscribeResponse> {
    return this.client.post<SubscribeResponse>("/subscriptions/subscribe", data)
  }

  /** Unsubscribe a contact from marketing email. */
  async unsubscribe(data: UnsubscribeOptions): Promise<UnsubscribeResponse> {
    return this.client.post<UnsubscribeResponse>(
      "/subscriptions/unsubscribe",
      data
    )
  }
}

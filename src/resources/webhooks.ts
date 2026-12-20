import { BaseResource } from "./base"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export type WebhookEventType =
  | "email.sent"
  | "email.delivered"
  | "email.opened"
  | "email.clicked"
  | "email.bounced"
  | "email.complained"
  | "email.rejected"
  | "email.delayed"
  | "email.rendering_failed"
  | "email.received"
  | "contact.subscribed"
  | "contact.unsubscribed"
  | "broadcast.started"
  | "broadcast.finished"
  | "workflow.execution.started"
  | "workflow.execution.completed"
  | "workflow.execution.exited"
  | "workflow.execution.failed"
  | "workflow.execution.cancelled"

export interface Webhook {
  id: string
  url: string
  events: WebhookEventType[]
  enabled: boolean
  hasSecret: boolean
  failureCount: number
  lastFailureAt: string | null
  lastDeliveryAt: string | null
  disabledAt: string | null
  projectId: string
  createdAt: string
  updatedAt: string
}

export type CreatedWebhook = Omit<Webhook, "hasSecret"> & { hasSecret: true, secret: string }

export interface RotateWebhookResponse {
  id: string
  secret: string
}

export interface CreateWebhookOptions {
  url: string
  events: WebhookEventType[]
  enabled?: boolean
}

export interface UpdateWebhookOptions {
  url?: string
  events?: WebhookEventType[]
  enabled?: boolean
}

export interface WebhookEventDefinition {
  name: WebhookEventType
  category: "EMAIL" | "SUBSCRIPTION" | "BROADCAST" | "WORKFLOW"
  description: string
}

export interface WebhookEventsResponse {
  items: WebhookEventDefinition[]
}

export type ListWebhooksOptions = PaginationOptions

export type ListWebhooksResponse = ListResponse<Webhook>

export class Webhooks extends BaseResource {
  /** List webhooks. */
  async list(options?: ListWebhooksOptions): Promise<ListWebhooksResponse> {
    return this.client.get("/webhooks", options)
  }

  /** Get a webhook. */
  async get(id: string): Promise<Webhook> {
    return this.client.get(path`/webhooks/${id}`)
  }

  /** Create a webhook. */
  async create(data: CreateWebhookOptions): Promise<CreatedWebhook> {
    return this.client.post("/webhooks", data)
  }

  /** Update a webhook. */
  async update(id: string, data: UpdateWebhookOptions): Promise<Webhook> {
    return this.client.put(path`/webhooks/${id}`, data)
  }

  /** Delete a webhook. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/webhooks/${id}`)
  }

  /** Send a test delivery to a webhook. */
  async test(id: string): Promise<{
    success: boolean
    status: number
    statusText: string
    message: string
  }> {
    return this.client.post(path`/webhooks/${id}/test`)
  }

  /** Rotate the signing secret of a webhook. */
  async rotate(id: string): Promise<RotateWebhookResponse> {
    return this.client.post(path`/webhooks/${id}/rotate`)
  }

  /** List the event types a webhook can subscribe to. */
  async events(): Promise<WebhookEventsResponse> {
    return this.client.get("/webhooks/events")
  }
}

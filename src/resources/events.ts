import type { Client } from "../client"
import { BaseResource } from "./base"
import type { SendBatchResponse } from "./batch"
import type { SendOptions } from "./emails/types"
import { EventNames } from "./events/names"
import type {
  ContactEvent,
  ListEventsOptions,
  ListEventsResponse,
  SendEventBatchOptions,
  SendEventOptions,
  SendEventResponse,
  SimulateEventResponse
} from "./events/types"
import { path } from "./path"

export { EventNames } from "./events/names"
export * from "./events/types"

export class Events extends BaseResource {
  public readonly names: EventNames

  constructor(client: Client) {
    super(client)
    this.names = new EventNames(client)
  }

  /** Record an event. */
  async send(
    data: SendEventOptions,
    options?: SendOptions
  ): Promise<SendEventResponse> {
    return this.client.post<SendEventResponse>(
      "/events",
      data,
      this.idempotencyHeaders(options?.idempotencyKey)
    )
  }

  /** Record up to 500 events in one request. */
  async sendBatch(
    data: SendEventBatchOptions,
    options?: SendOptions
  ): Promise<SendBatchResponse> {
    return this.client.post<SendBatchResponse>(
      "/events/batch",
      data,
      this.idempotencyHeaders(options?.idempotencyKey)
    )
  }

  /** Show what workflows would do with an event without recording it. */
  async simulate(data: SendEventOptions): Promise<SimulateEventResponse> {
    return this.client.post<SimulateEventResponse>("/events/simulate", data)
  }

  /** List events. */
  async list(options?: ListEventsOptions): Promise<ListEventsResponse> {
    return this.client.get<ListEventsResponse>("/events", options)
  }

  /** Get an event. */
  async get(id: string): Promise<ContactEvent> {
    return this.client.get<ContactEvent>(path`/events/${id}`)
  }
}

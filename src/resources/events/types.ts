import type { ListResponse } from "../list-response"
import type { PaginationOptions } from "../pagination-options"

export type EventSource = "API" | "SYSTEM"

export type EventDataType = "STRING" | "NUMBER" | "BOOLEAN" | "DATE"

export type EventSchema = Record<string, EventDataType>

export type EventIdentityOptions =
  | { contactId: string, email?: never, externalId?: never }
  | { email: string, externalId?: string, contactId?: never }
  | { email?: string, externalId: string, contactId?: never }

export interface EventContentOptions {
  name: string
  data?: Record<string, unknown>
  contactData?: Record<string, unknown>
  occurredAt?: string
  backfill?: boolean
}

export type SendEventOptions = EventContentOptions & EventIdentityOptions

export interface SendEventResponse {
  id: string
  name: string
  contactId: string
  occurredAt: string
}

export interface SendEventBatchOptions {
  events: SendEventOptions[]
}

export interface EventOutcome {
  workflowId: string
  workflowName: string | null
  executionId: string | null
  outcome: string
}

export interface SimulateEventResponse {
  outcomes: EventOutcome[]
}

export interface ContactEvent {
  id: string
  name: string
  contactId: string
  contactEmail: string | null
  data: Record<string, unknown>
  source: EventSource
  backfill: boolean
  depth: number
  outcomes: EventOutcome[] | null
  occurredAt: string
  dispatchedAt: string | null
  createdAt: string
}

export interface ListContactEventsOptions extends PaginationOptions {
  name?: string
  from?: string
  to?: string
}

export interface ListEventsOptions extends ListContactEventsOptions {
  contactId?: string
}

export type ListEventsResponse = ListResponse<ContactEvent>

export interface EventDefinition {
  name: string
  schema: EventSchema | null
  dataKeys: string[]
  lastSeenAt: string | null
  createdAt: string
}

export type ListEventDefinitionsOptions = PaginationOptions

export type ListEventDefinitionsResponse = ListResponse<EventDefinition>

export interface CreateEventDefinitionOptions {
  name: string
  schema?: EventSchema | null
}

export interface UpdateEventDefinitionOptions {
  schema: EventSchema | null
}

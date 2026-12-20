import { BaseResource } from "./base"
import type { ActivityItem } from "./activity"
import type { BatchResponse } from "./batch"
import type { DeleteResponse } from "./delete-response"
import type { ListContactEventsOptions, ListEventsResponse } from "./events/types"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export interface ContactSummary {
  id: string
  email: string
  externalId: string | null
  subscribed: boolean
  createdAt: string
}

export interface Contact extends ContactSummary {
  data: Record<string, unknown> | null
  unsubscribedAt: string | null
  unsubscribedBy: "USER" | "BOUNCE" | "COMPLAINT" | "API" | "ADMIN" | null
  resubscriptionLocked: boolean
  bounceCount: number
  lastBouncedAt: string | null
  lastEventAt: string | null
  projectId: string
  updatedAt: string
}

export interface CreateContactOptions {
  email: string
  externalId?: string | null
  subscribed?: boolean
  data?: Record<string, unknown>
}

export interface UpdateContactOptions {
  email?: string
  externalId?: string | null
  subscribed?: boolean
  data?: Record<string, unknown> | null
}

export interface UpdateContactBatchEntry {
  email: string
  externalId?: string | null
  subscribed?: boolean
  data?: Record<string, unknown> | null
}

export interface UpdateContactBatchOptions {
  contacts: UpdateContactBatchEntry[]
  triggerWorkflows?: boolean
}

export type ContactBatchResponse = BatchResponse<ContactSummary>

export interface AddContactsOptions {
  contactIds: string[]
}

export interface AddContactsResponse {
  addedCount: number
  contacts: ContactSummary[]
}

export interface CreateContactBatchOptions {
  contacts: CreateContactOptions[]
  audienceId?: string
  topicId?: string
  triggerWorkflows?: boolean
}

export interface ListContactsOptions extends PaginationOptions {
  search?: string
  externalId?: string
  excludeAudienceId?: string
  subscribed?: boolean
}

export type ListContactsResponse = ListResponse<Contact>

export interface ListContactActivityOptions extends PaginationOptions {
  from?: string
  to?: string
}

export class Contacts extends BaseResource {
  /** List contacts. */
  async list(options?: ListContactsOptions): Promise<ListContactsResponse> {
    return this.client.get<ListContactsResponse>("/contacts", options)
  }

  /** Create a contact. */
  async create(data: CreateContactOptions): Promise<Contact> {
    return this.client.post<Contact>("/contacts", data)
  }

  /** Get a contact. */
  async get(id: string): Promise<Contact> {
    return this.client.get<Contact>(path`/contacts/${id}`)
  }

  /** Update a contact. */
  async update(id: string, data: UpdateContactOptions): Promise<Contact> {
    return this.client.put<Contact>(path`/contacts/${id}`, data)
  }

  /** Delete a contact. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/contacts/${id}`)
  }

  /** Update many contacts in one request, matched by email. */
  async updateBatch(
    data: UpdateContactBatchOptions
  ): Promise<ContactBatchResponse> {
    return this.client.put<ContactBatchResponse>("/contacts/batch", data)
  }

  /** Create many contacts in one request. */
  async createBatch(data: CreateContactBatchOptions): Promise<ContactBatchResponse> {
    return this.client.post<ContactBatchResponse>("/contacts/batch", data)
  }

  /** List the activity of a contact. */
  async activity(
    id: string,
    options?: ListContactActivityOptions
  ): Promise<ListResponse<ActivityItem>> {
    return this.client.get(path`/contacts/${id}/activity`, options)
  }

  /** List the events of a contact. */
  async events(
    id: string,
    options?: ListContactEventsOptions
  ): Promise<ListEventsResponse> {
    return this.client.get<ListEventsResponse>(path`/contacts/${id}/events`, options)
  }
}

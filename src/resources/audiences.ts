import { BaseResource } from "./base"
import type { AddContactsOptions, AddContactsResponse, Contact } from "./contacts"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export interface Audience {
  id: string
  name: string
  description: string | null
  visibility: "PUBLIC" | "PRIVATE"
  projectId: string
  createdAt: string
  updatedAt: string
  contactsCount: number
  subscribedContactsCount: number
  broadcastsCount: number
  topicsCount: number
  segmentsCount: number
}

export type AudienceMutationResponse = Omit<
  Audience,
  | "contactsCount"
  | "subscribedContactsCount"
  | "broadcastsCount"
  | "topicsCount"
  | "segmentsCount"
>

export interface CreateAudienceOptions {
  name: string
  description?: string
  visibility?: "PUBLIC" | "PRIVATE"
}

export interface UpdateAudienceOptions {
  name?: string
  description?: string
  visibility?: "PUBLIC" | "PRIVATE"
}

export interface ListAudiencesOptions extends PaginationOptions {
  search?: string
}

export type ListAudiencesResponse = ListResponse<Audience>

export class Audiences extends BaseResource {
  /** List audiences. */
  async list(options?: ListAudiencesOptions): Promise<ListAudiencesResponse> {
    return this.client.get<ListAudiencesResponse>("/audiences", options)
  }

  /** Create an audience. */
  async create(data: CreateAudienceOptions): Promise<AudienceMutationResponse> {
    return this.client.post<AudienceMutationResponse>("/audiences", data)
  }

  /** Get an audience. */
  async get(id: string): Promise<Audience> {
    return this.client.get<Audience>(path`/audiences/${id}`)
  }

  /** Update an audience. */
  async update(
    id: string,
    data: UpdateAudienceOptions
  ): Promise<AudienceMutationResponse> {
    return this.client.put<AudienceMutationResponse>(path`/audiences/${id}`, data)
  }

  /** Delete an audience and keep its contacts. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/audiences/${id}`)
  }

  /** Add contacts to an audience. */
  async addContacts(
    id: string,
    data: AddContactsOptions
  ): Promise<AddContactsResponse> {
    return this.client.post(path`/audiences/${id}/contacts`, data)
  }

  /** Remove a contact from an audience. */
  async removeContact(
    id: string,
    contactId: string
  ): Promise<{ audienceId: string; contactId: string; removed: true }> {
    return this.client.delete(path`/audiences/${id}/contacts/${contactId}`)
  }

  /** List the contacts in an audience. */
  async listContacts(
    id: string,
    options?: PaginationOptions & {
      search?: string
      subscribed?: boolean
      excludeTopicId?: string
      }
  ): Promise<ListResponse<Contact>> {
    return this.client.get(path`/audiences/${id}/contacts`, options)
  }
}

import { BaseResource } from "./base"
import type { AddContactsOptions, AddContactsResponse, Contact } from "./contacts"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export interface Topic {
  id: string
  name: string
  description: string | null
  audienceId: string
  createdAt: string
  updatedAt: string
  contactsCount: number
  subscribedContactsCount: number
  broadcastsCount: number
}

export type TopicMutationResponse = Omit<
  Topic,
  "contactsCount" | "subscribedContactsCount" | "broadcastsCount"
>

export interface CreateTopicOptions {
  audienceId: string
  name: string
  description?: string
}

export interface UpdateTopicOptions {
  name?: string
  description?: string
}

export interface ListTopicsOptions extends PaginationOptions {
  audienceId?: string
  search?: string
}

export type ListTopicsResponse = ListResponse<Topic>

export class Topics extends BaseResource {
  /** List topics. */
  async list(options?: ListTopicsOptions): Promise<ListTopicsResponse> {
    return this.client.get<ListTopicsResponse>("/topics", options)
  }

  /** Create a topic. */
  async create(data: CreateTopicOptions): Promise<TopicMutationResponse> {
    return this.client.post<TopicMutationResponse>("/topics", data)
  }

  /** Get a topic. */
  async get(id: string): Promise<Topic> {
    return this.client.get<Topic>(path`/topics/${id}`)
  }

  /** Update a topic. */
  async update(
    id: string,
    data: UpdateTopicOptions
  ): Promise<TopicMutationResponse> {
    return this.client.put<TopicMutationResponse>(path`/topics/${id}`, data)
  }

  /** Delete a topic. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/topics/${id}`)
  }

  /** Add contacts to a topic. */
  async addContacts(
    id: string,
    data: AddContactsOptions
  ): Promise<AddContactsResponse> {
    return this.client.post(path`/topics/${id}/contacts`, data)
  }

  /** Remove a contact from a topic. */
  async removeContact(
    id: string,
    contactId: string
  ): Promise<{ topicId: string; contactId: string; removed: true }> {
    return this.client.delete(path`/topics/${id}/contacts/${contactId}`)
  }

  /** List the contacts in a topic. */
  async listContacts(
    id: string,
    options?: PaginationOptions & {
      search?: string
      subscribed?: boolean
      }
  ): Promise<ListResponse<Contact>> {
    return this.client.get(path`/topics/${id}/contacts`, options)
  }
}

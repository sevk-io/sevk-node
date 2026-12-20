import { BaseResource } from "../base"
import { path } from "../path"
import type {
  CreateEventDefinitionOptions,
  EventDefinition,
  ListEventDefinitionsOptions,
  ListEventDefinitionsResponse,
  UpdateEventDefinitionOptions
} from "./types"

export class EventNames extends BaseResource {
  /** List event definitions. */
  async list(options?: ListEventDefinitionsOptions): Promise<ListEventDefinitionsResponse> {
    return this.client.get<ListEventDefinitionsResponse>("/events/names", options)
  }

  /** Get an event definition. */
  async get(name: string): Promise<EventDefinition> {
    return this.client.get<EventDefinition>(path`/events/names/${name}`)
  }

  /** Create an event definition. */
  async create(data: CreateEventDefinitionOptions): Promise<EventDefinition> {
    return this.client.post<EventDefinition>("/events/names", data)
  }

  /** Replace the schema of an event definition. */
  async update(name: string, data: UpdateEventDefinitionOptions): Promise<EventDefinition> {
    return this.client.put<EventDefinition>(path`/events/names/${name}`, data)
  }

  /** Delete an event definition. */
  async delete(name: string): Promise<{ name: string, deleted: true }> {
    return this.client.delete<{ name: string, deleted: true }>(path`/events/names/${name}`)
  }
}

import { BaseResource } from "./base"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export type TemplateStyle = "HTML" | "MARKUP"

export interface Template {
  id: string
  title: string
  content: string
  style: TemplateStyle
  projectId: string
  createdAt: string
  updatedAt: string
}

export interface CreateTemplateOptions {
  title: string
  content: string
  style?: TemplateStyle
}

export interface UpdateTemplateOptions {
  title?: string
  content?: string
  style?: TemplateStyle
}

export interface DuplicateTemplateOptions {
  title?: string
}

export interface ListTemplatesOptions extends PaginationOptions {
  search?: string
}

export type ListTemplatesResponse = ListResponse<Template>

export class Templates extends BaseResource {
  /** List templates. */
  async list(options?: ListTemplatesOptions): Promise<ListTemplatesResponse> {
    return this.client.get<ListTemplatesResponse>("/templates", options)
  }

  /** Create a template. */
  async create(data: CreateTemplateOptions): Promise<Template> {
    return this.client.post<Template>("/templates", data)
  }

  /** Get a template. */
  async get(id: string): Promise<Template> {
    return this.client.get<Template>(path`/templates/${id}`)
  }

  /** Update a template. */
  async update(id: string, data: UpdateTemplateOptions): Promise<Template> {
    return this.client.put<Template>(path`/templates/${id}`, data)
  }

  /** Delete a template. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/templates/${id}`)
  }

  /** Duplicate a template. */
  async duplicate(id: string, data?: DuplicateTemplateOptions): Promise<Template> {
    return this.client.post<Template>(path`/templates/${id}/duplicate`, data)
  }
}

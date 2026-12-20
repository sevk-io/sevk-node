import { BaseResource } from "./base"
import type { ContactSummary } from "./contacts"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export type SegmentRuleField =
  | "id"
  | "email"
  | "externalId"
  | "subscribed"
  | "unsubscribedAt"
  | "unsubscribedBy"
  | "resubscriptionLocked"
  | "bounceCount"
  | "lastBouncedAt"
  | "createdAt"
  | "updatedAt"
  | `data.${string}`

export type SegmentRuleOperator =
  | "EQUALS"
  | "NOT_EQUALS"
  | "CONTAINS"
  | "NOT_CONTAINS"
  | "STARTS_WITH"
  | "ENDS_WITH"
  | "GREATER_THAN"
  | "LESS_THAN"
  | "GREATER_OR_EQUAL"
  | "LESS_OR_EQUAL"
  | "IS_EMPTY"
  | "IS_NOT_EMPTY"
  | "IN"
  | "NOT_IN"

export interface SegmentRule {
  field: SegmentRuleField
  operator: SegmentRuleOperator
  value: unknown
  groupId?: string
  groupOperator?: "AND" | "OR"
}

export interface SegmentGroup {
  id: string
  operator: "AND" | "OR"
}

export interface Segment {
  id: string
  name: string
  rules: SegmentRule[]
  operator: "AND" | "OR"
  limitToTopics: string[]
  groups: SegmentGroup[] | null
  audienceId: string
  createdAt: string
  updatedAt: string
  lastRunAt: string | null
  lastRunCount: number | null
}


export interface UpdateSegmentOptions {
  name?: string
  rules?: SegmentRule[]
  operator?: "AND" | "OR"
  limitToTopics?: string[]
  groups?: SegmentGroup[]
  triggerWorkflows?: boolean
}

export interface PreviewSegmentOptions {
  audienceId: string
  rules: SegmentRule[]
  operator: "AND" | "OR"
  limitToTopics?: string[]
  groups?: SegmentGroup[]
}

export interface CreateSegmentOptions extends PreviewSegmentOptions {
  name: string
}

export interface PreviewSegmentContact extends ContactSummary {
  data: Record<string, unknown> | null
}

export interface PreviewSegmentResponse {
  contactsCount: number
  contacts: PreviewSegmentContact[]
}

export interface CalculateSegmentResponse {
  contactsCount: number
  segmentId: string
  segmentName: string
  lastRunAt: string
}

export interface ListSegmentsOptions extends PaginationOptions {
  audienceId?: string
  search?: string
}

export type ListSegmentsResponse = ListResponse<Segment>

export class Segments extends BaseResource {
  /** List segments. */
  async list(options?: ListSegmentsOptions): Promise<ListSegmentsResponse> {
    return this.client.get<ListSegmentsResponse>("/segments", options)
  }

  /** Create a segment. */
  async create(data: CreateSegmentOptions): Promise<Segment> {
    return this.client.post<Segment>("/segments", data)
  }

  /** Preview the contacts a set of rules matches without saving a segment. */
  async preview(data: PreviewSegmentOptions): Promise<PreviewSegmentResponse> {
    return this.client.post<PreviewSegmentResponse>("/segments/preview", data)
  }

  /** Get a segment. */
  async get(id: string): Promise<Segment> {
    return this.client.get<Segment>(path`/segments/${id}`)
  }

  /** Update a segment. */
  async update(id: string, data: UpdateSegmentOptions): Promise<Segment> {
    return this.client.put<Segment>(path`/segments/${id}`, data)
  }

  /** Delete a segment. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/segments/${id}`)
  }

  /** Recount the contacts in a segment. */
  async calculate(id: string): Promise<CalculateSegmentResponse> {
    return this.client.post<CalculateSegmentResponse>(
      path`/segments/${id}/calculate`
    )
  }
}

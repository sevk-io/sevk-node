import { BaseResource } from "./base"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"

export type ActivityEventType = "EMAIL" | "SUBSCRIPTION"
export type ActivityAction =
  | "REQUESTED"
  | "SENT"
  | "DELIVERED"
  | "OPENED"
  | "CLICKED"
  | "BOUNCED"
  | "COMPLAINT"
  | "FAILED"
  | "SUBSCRIBED"
  | "UNSUBSCRIBED"
  | "DELAYED"
  | "REJECTED"

export interface ActivityContact {
  id: string
  email: string | null
}

export interface ActivityEmail {
  id: string
  subject: string | null
  to: string | null
}

export interface ActivityBroadcast {
  id: string
  name: string | null
}

export interface ActivityItem {
  id: string
  eventType: ActivityEventType
  action: ActivityAction
  description: string | null
  contact: ActivityContact | null
  email: ActivityEmail | null
  broadcast: ActivityBroadcast | null
  link: string | null
  userAgent: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
}

export interface ListActivityOptions extends PaginationOptions {
  eventType?: ActivityEventType
  action?: ActivityAction[]
  from?: string
  to?: string
  search?: string
}

export type ListActivityResponse = ListResponse<ActivityItem>

export interface ActivityStatsResponse {
  sentCount: number
  deliveredCount: number
  openedCount: number
  clickedCount: number
  bouncedCount: number
  marketingCount: number
  transactionalCount: number
  rates: {
    open: number
    click: number
    bounce: number
    delivery: number
  }
}

export class Activity extends BaseResource {
  /** List activity. */
  async list(options?: ListActivityOptions): Promise<ListActivityResponse> {
    return this.client.get("/activity", options)
  }

  /** Get email totals and rates for the project. */
  async stats(): Promise<ActivityStatsResponse> {
    return this.client.get("/activity/stats")
  }
}

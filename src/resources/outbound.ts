import { BaseResource } from "./base"
import type { FreeAllowance } from "./free-allowance"

export type OutboundPauseReason =
  "MONTHLY_EMAIL_LIMIT" | "MANUAL_SUSPEND" | "INSUFFICIENT_BALANCE" | string

export interface OutboundAllowance {
  monthlyEmailLimit: number | null
  adminMonthlyEmailLimit: number | null
  effectiveMonthlyEmailLimit: number | null
  monthlyEmailsUsed: number
  limitEmailsUsed: number
  monthlyRemaining: number | null
  rateLimit: number | null
  freeEmails: FreeAllowance
  pausedAt: string | null
  pausedReason: OutboundPauseReason | null
}

export interface OutboundQuota extends OutboundAllowance {
  projectId: string
  emailPrice: string
  resetAt: string
  createdAt: string
  updatedAt: string
}

export interface UpdateOutboundQuotaOptions {
  monthlyEmailLimit: number | null
}

export class Outbound extends BaseResource {
  /** Get the outbound quota. */
  async getQuota(): Promise<OutboundQuota> {
    return this.client.get("/outbound-settings/quota")
  }

  /** Set the outbound monthly limit. */
  async updateQuota(data: UpdateOutboundQuotaOptions): Promise<OutboundQuota> {
    return this.client.put("/outbound-settings/quota", data)
  }

  /** Resume sending after a pause. */
  async resumeQuota(): Promise<OutboundQuota> {
    return this.client.post("/outbound-settings/quota/resume")
  }

  /** Reset the usage counted against the custom limit. */
  async resetLimit(): Promise<OutboundQuota> {
    return this.client.post("/outbound-settings/quota/reset-limit")
  }

  /** Pause transactional sending. */
  async pauseQuota(): Promise<OutboundQuota> {
    return this.client.post("/outbound-settings/quota/pause")
  }
}

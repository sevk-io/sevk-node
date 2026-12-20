import type { BroadcastLifecycleStatus } from "../broadcasts/types"
import type { EmailReference } from "../emails/types"
import type { FreeAllowance } from "../free-allowance"
import type { ListResponse } from "../list-response"
import type { PaginationOptions } from "../pagination-options"

export type InboundEmailStatus =
  "RECEIVED" | "PROCESSED" | "BOUNCED" | "BLOCKED" | "FAILED"

export type InboundBlocklistType = "EMAIL" | "DOMAIN" | "IP"

export interface InboundAttachment {
  id: string
  filename: string
  contentType: string
  contentId: string | null
  size: number
  createdAt: string
}

export interface InboundReplyEmailSummary {
  id: string
  subject: string | null
  to: string | null
}

export interface InboundReplyBroadcastSummary {
  id: string
  name: string
}

export interface InboundEmailSummary {
  id: string
  messageId: string | null
  from: string
  to: string
  subject: string | null
  status: InboundEmailStatus
  isSpam: boolean
  isVirus: boolean
  spamScore: number | null
  rawSize: number
  domainId: string | null
  replyToEmailId: string | null
  replyToBroadcastId: string | null
  receivedAt: string
  createdAt: string
  replyToEmail: InboundReplyEmailSummary | null
  replyToBroadcast: InboundReplyBroadcastSummary | null
}

export interface InboundEmail extends Omit<InboundEmailSummary, "replyToEmail" | "replyToBroadcast"> {
  cc: string[]
  inReplyTo: string | null
  references: string[]
  text: string | null
  html: string | null
  headers: unknown
  projectId: string
  processedAt: string | null
  updatedAt: string
  attachments: InboundAttachment[]
  replyToEmail: EmailReference | null
  replyToBroadcast: {
    id: string
    name: string
    subject: string
    status: BroadcastLifecycleStatus
    createdAt: string
  } | null
}

export interface InboundStats {
  totalCount: number
  countsByStatus: InboundStatsCounts
  spamCount: number
  blocklistRejectedCount: number
}

export interface InboundStatsCounts {
  RECEIVED: number
  PROCESSED: number
  BOUNCED: number
  BLOCKED: number
  FAILED: number
}

export interface InboundRoute {
  id: string
  projectId: string
  name: string
  pattern: string
  target: string
  priority: number
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateInboundRouteOptions {
  name: string
  pattern: string
  target: string
  priority?: number
  enabled?: boolean
}

export type UpdateInboundRouteOptions = Partial<CreateInboundRouteOptions>

export type ListInboundRouteOptions = PaginationOptions

export type InboundRouteListPage = ListResponse<InboundRoute>

export interface InboundBlocklistEntry {
  id: string
  projectId: string
  type: InboundBlocklistType
  value: string
  reason: string | null
  createdAt: string
}

export interface AddInboundBlocklistOptions {
  type: InboundBlocklistType
  value: string
  reason?: string | null
}

export type ListInboundBlocklistOptions = PaginationOptions

export type InboundBlocklistListPage = ListResponse<InboundBlocklistEntry>

export interface InboundAllowance {
  monthlyEmailLimit: number | null
  monthlyEmailsUsed: number
  monthlyRemaining: number | null
  freeEmails: FreeAllowance
  pausedAt: string | null
  pausedReason: string | null
}

export interface InboundQuota extends InboundAllowance {
  projectId: string
  emailPrice: string
  resetAt: string
  createdAt: string
  updatedAt: string
}

export interface UpdateInboundQuotaOptions {
  monthlyEmailLimit: number | null
}

export interface InboundSecurityConfig {
  id?: string
  domainId: string
  dmarcStrict: boolean
  spfRequired: boolean
  spamThreshold: number | null
  catchAllEnabled: boolean
  acceptedRecipients: string[]
  maxAttachmentSize: number
  allowedMimeTypes: string[]
  createdAt?: string
  updatedAt?: string
  platform: {
    maxAttachmentSizeCap: number
  }
}

export interface UpdateInboundSecurityOptions {
  dmarcStrict?: boolean
  spfRequired?: boolean
  spamThreshold?: number | null
  catchAllEnabled?: boolean
  acceptedRecipients?: string[]
  maxAttachmentSize?: number
  allowedMimeTypes?: string[]
}

export interface ListInboundOptions extends PaginationOptions {
  search?: string
  status?: InboundEmailStatus
  domainId?: string
  broadcastId?: string
  isSpam?: boolean
  isVirus?: boolean
}

export type InboundListPage = ListResponse<InboundEmailSummary>

export interface InboundAttachmentDownload {
  url: string
  filename: string
  contentType: string
}

import type { EmailType } from "../emails/types"
import type { ListResponse } from "../list-response"
import type { PaginationOptions } from "../pagination-options"

export type BroadcastLifecycleStatus =
  | "DRAFT"
  | "SCHEDULED"
  | "STARTING"
  | "SENDING"
  | "SENT"
  | "FAILED"
  | "CANCELLING"
  | "CANCELLED"

export interface BroadcastCostEstimate {
  estimatedCost: string
  emailPrice: string
  recipientCount: number
  currentBalance: string
  hasSufficientBalance: boolean
  shortfall: string
  availableFreeEmailsCount: number
  freeEmailsCount: number
  paidEmailsCount: number
}

interface BroadcastTargetIds {
  audienceId?: string
  topicId?: string
  segmentId?: string
}

export type BroadcastRecipientEstimateInput =
  | BroadcastTargetIds & { targetType: "ALL" }
  | BroadcastTargetIds & { targetType: "AUDIENCE", audienceId: string }
  | BroadcastTargetIds & { targetType: "TOPIC", topicId: string }
  | BroadcastTargetIds & { targetType: "SEGMENT", segmentId: string }

export interface BroadcastRecipientEstimate {
  recipientCount: number
}

export interface BroadcastEmailContact {
  id: string | null
  email: string
}

export type BroadcastEmailStatus =
  | "PENDING"
  | "SENT"
  | "DELIVERED"
  | "BOUNCED"
  | "OPENED"
  | "COMPLAINT"
  | "FAILED"
  | "SUPPRESSED"

export interface BroadcastEmail {
  id: string
  messageId: string | null
  to: string
  subject: string
  status: BroadcastEmailStatus
  type: EmailType
  openedAt: string | null
  clickedAt: string | null
  unsubscribedAt: string | null
  createdAt: string
  contact: BroadcastEmailContact
}

export type ListBroadcastEmailsResponse = ListResponse<BroadcastEmail>

export interface BroadcastStatusWarning {
  type: "FAILED_EMAILS"
  message: string
  failedCount: number
}

export interface BroadcastStatusProgress {
  percentage: number
  sentCount: number
  recipientCount: number
  pendingCount: number
  estimatedTimeRemainingMs: number | null
}

export interface BroadcastStatusSchedule {
  scheduledAt: string | null
  timeUntilSendMs: number
  isPastDue: boolean
}

export interface BroadcastStatusCompletion {
  completedAt: string | null
  sentCount: number
  successRate: number
}

export interface BroadcastStatusResponse {
  id: string
  name: string
  status: BroadcastLifecycleStatus
  recipientCount: number
  sentCount: number
  failedCount: number
  pendingCount: number
  createdAt: string
  sentAt: string | null
  completedAt: string | null
  scheduledAt: string | null
  step?: string
  stepLabel?: string
  stepIndex?: number
  stepCount?: number
  stepProgress?: number
  warning?: BroadcastStatusWarning
  progress?: BroadcastStatusProgress
  schedule?: BroadcastStatusSchedule
  completion?: BroadcastStatusCompletion
}

export interface BroadcastAnalyticsRates {
  delivery: number
  open: number
  click: number
  bounce: number
  unsubscribe: number
}

export interface BroadcastAnalytics {
  attemptedCount: number
  sentCount: number
  deliveredCount: number
  openedCount: number
  clickedCount: number
  clickCount: number
  bouncedCount: number
  failedCount: number
  unsubscribedCount: number
  rates: BroadcastAnalyticsRates
}

export interface BroadcastCounts {
  recipientCount: number
  sentCount: number
  failedCount: number
  deliveredCount: number
  openedCount: number
  clickedCount: number
  bouncedCount: number
  complainedCount: number
  unsubscribedCount: number
}

export interface BroadcastVariant extends BroadcastCounts {
  id: string
  broadcastId: string
  label: string
  subject: string | null
  body: string | null
  senderName: string | null
  isWinner: boolean
  createdAt: string
  updatedAt: string
}

export type BroadcastABTestStatus =
  | "SCHEDULED"
  | "TESTING"
  | "EVALUATING"
  | "ROLLING_OUT"
  | "COMPLETED"
  | "FAILED"

export interface BroadcastAbTest {
  id: string
  broadcastId: string
  testPercent: number
  evalAfterMinutes: number
  scheduledEvalAt: string | null
  winnerMetric: "OPEN_RATE" | "CLICK_RATE"
  winnerVariantId: string | null
  evaluatedAt: string | null
  status: BroadcastABTestStatus
  createdAt: string
  updatedAt: string
}

export interface VariantInput {
  label: string
  subject?: string
  body?: string
  senderName?: string
}

export interface AbTestConfigInput {
  testPercent: number
  evalAfterMinutes: number
  winnerMetric?: "OPEN_RATE" | "CLICK_RATE"
}

export interface BroadcastTopicRef {
  id: string
  name: string
  contactsCount: number
  subscribedContactsCount: number
  broadcastsCount: number
}

export interface BroadcastAudienceRef extends BroadcastTopicRef {
  topicsCount: number
  segmentsCount: number
}

export interface BroadcastSegmentRef {
  id: string
  name: string
}

export interface BroadcastDomainRef {
  id: string
  domain: string
  senderName: string | null
  verified: boolean
}

export interface Broadcast extends BroadcastCounts {
  id: string
  name: string
  subject: string
  body: string
  style: "MARKUP" | "HTML"
  status: BroadcastLifecycleStatus
  targetType: BroadcastRecipientEstimateInput["targetType"]
  audienceId: string | null
  topicId: string | null
  segmentId: string | null
  email: string | null
  senderName: string | null
  replyTo: string | null
  replyToInbound: boolean
  domainId: string | null
  scheduledAt: string | null
  sentAt: string | null
  completedAt: string | null
  deliveredAt: string | null
  includeListUnsubscribeHeader: boolean
  openTracking: boolean | null
  clickTracking: boolean | null
  projectId: string
  createdAt: string
  updatedAt: string
  audience: BroadcastAudienceRef | null
  topic: BroadcastTopicRef | null
  segment: BroadcastSegmentRef | null
  domain: BroadcastDomainRef | null
  estimatedCost: string | null
  actualCost: string | null
  variants: BroadcastVariant[]
  abTest: BroadcastAbTest | null
}

type BroadcastMetricField = "estimatedCost" | "actualCost" | keyof BroadcastCounts

type BroadcastVariantField = "variants" | "abTest"

export type BroadcastSummary = Omit<Broadcast, BroadcastVariantField>

export type BroadcastWithVariants = Omit<Broadcast, BroadcastMetricField>

export type BroadcastTargetInput =
  | Exclude<BroadcastRecipientEstimateInput, { targetType: "AUDIENCE" }>
  | BroadcastTargetIds & { targetType?: "AUDIENCE", audienceId: string }

export type CreateBroadcastOptions = CreateBroadcastFields & BroadcastTargetInput

interface CreateBroadcastFields {
  name: string
  subject: string
  body?: string
  style?: "MARKUP" | "HTML"
  senderName: string
  email?: string
  replyTo?: string
  replyToInbound?: boolean
  domainId: string
  scheduledAt?: string
  includeListUnsubscribeHeader?: boolean
  openTracking?: boolean | null
  clickTracking?: boolean | null
  variants?: VariantInput[]
  abTest?: AbTestConfigInput
}

export interface UpdateBroadcastOptions {
  name?: string
  subject?: string
  body?: string
  style?: "MARKUP" | "HTML"
  targetType?: BroadcastRecipientEstimateInput["targetType"]
  audienceId?: string | null
  topicId?: string | null
  segmentId?: string | null
  senderName?: string
  email?: string
  replyTo?: string | null
  replyToInbound?: boolean
  domainId?: string
  scheduledAt?: string | null
  includeListUnsubscribeHeader?: boolean
  openTracking?: boolean | null
  clickTracking?: boolean | null
  variants?: VariantInput[] | null
  abTest?: AbTestConfigInput | null
}

export interface ListBroadcastsOptions extends PaginationOptions {
  search?: string
  status?: BroadcastLifecycleStatus
}

export type ListBroadcastsResponse = ListResponse<BroadcastSummary>

export type ListActiveBroadcastsOptions = PaginationOptions

export type ListActiveBroadcastsResponse = ListResponse<ActiveBroadcast>

export interface ActiveBroadcast {
  id: string
  name: string
  status: BroadcastLifecycleStatus
  sentCount: number
  failedCount: number
  recipientCount: number
  scheduledAt: string | null
  abTest: Pick<BroadcastAbTest, "status" | "scheduledEvalAt" | "testPercent"> | null
}

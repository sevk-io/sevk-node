import type { ListResponse } from "../list-response"
import type { PaginationOptions } from "../pagination-options"

export type WorkflowStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED"

export type WorkflowEmailType = "MARKETING" | "TRANSACTIONAL"

export type WorkflowPendingAction = "SEND" | "SKIP"

export type WorkflowExecutionStatus =
  | "RUNNING"
  | "WAITING"
  | "COMPLETED"
  | "EXITED"
  | "FAILED"
  | "CANCELLED"

export type WorkflowExecutionStepStatus =
  | "PENDING"
  | "COMPLETED"
  | "SKIPPED"
  | "FAILED"
  | "TIMED_OUT"
  | "RECEIVED"
  | "CANCELLED"

export type WorkflowRuleOperator =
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

export type WorkflowLogicalOperator = "AND" | "OR"

export interface WorkflowRule {
  field: string
  operator: WorkflowRuleOperator
  value?: unknown
  groupId?: string | null
  groupOperator?: WorkflowLogicalOperator
}

export interface WorkflowRuleGroup {
  id: string
  operator: WorkflowLogicalOperator
}

export interface WorkflowRuleSet {
  rules?: WorkflowRule[]
  operator?: WorkflowLogicalOperator
  groups?: WorkflowRuleGroup[] | null
}

export interface WorkflowEventTrigger {
  type: "EVENT"
  eventName?: string
  filter?: WorkflowRuleSet | null
}

export interface WorkflowSegmentTrigger {
  type: "SEGMENT"
  segmentId?: string
  transition?: "ENTERED" | "LEFT"
  filter?: WorkflowRuleSet | null
}

export interface WorkflowDateTrigger {
  type: "DATE"
  field?: string
  offset?: string | null
  repeat?: "NONE" | "YEARLY"
  time?: string | null
  filter?: WorkflowRuleSet | null
}

export interface WorkflowContactUpdatedTrigger {
  type: "CONTACT_UPDATED"
  field?: string
  from?: unknown
  to?: unknown
  filter?: WorkflowRuleSet | null
}

export type WorkflowTrigger =
  | WorkflowEventTrigger
  | WorkflowSegmentTrigger
  | WorkflowDateTrigger
  | WorkflowContactUpdatedTrigger

export interface WorkflowEntry {
  mode?: "ONCE" | "EVERY" | "THROTTLE"
  key?: string | null
  window?: string | null
}

export interface WorkflowExitRule {
  eventName?: string
  filter?: WorkflowRuleSet | null
  match?: string | null
}

export interface WorkflowTimezone {
  zone?: string | null
  field?: string | null
}

export type WorkflowWeekday = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN"

export interface WorkflowSendWindow {
  days?: WorkflowWeekday[]
  start?: string
  end?: string
}

export interface WorkflowLayoutPosition {
  x: number
  y: number
}

export interface WorkflowSendEmailConfig {
  templateId?: string
  from?: string
  subject?: string
  replyTo?: string | null
  ignoreSendWindow?: boolean
}

export interface WorkflowDelayConfig {
  duration?: string | null
  until?: string | null
  offset?: string | null
  time?: string | null
}

export interface WorkflowWaitForEventConfig {
  eventName?: string
  timeout?: string
  filter?: WorkflowRuleSet | null
  match?: string | null
  emailStep?: string | null
}

export interface WorkflowUpdateContactConfig {
  data?: Record<string, unknown> | null
  subscribed?: boolean | null
}

export interface WorkflowAudienceConfig {
  audienceId?: string
}

export interface WorkflowSplitVariant {
  key: string
  weight: number
}

export interface WorkflowSplitWinner {
  metric: "OPENED" | "CLICKED"
  sampleSize: number
}

export interface WorkflowSplitConfig {
  variants?: WorkflowSplitVariant[]
  winner?: WorkflowSplitWinner | null
}

export interface WorkflowWebhookConfig {
  url?: string
  method?: "POST" | "PUT" | "PATCH" | null
  headers?: Record<string, string | null> | null
  body?: unknown
  onFailure?: "CONTINUE" | "FAIL" | null
}

export interface WorkflowExitConfig {
  reason?: string | null
}

export interface WorkflowSendEmailStep {
  key: string
  type: "SEND_EMAIL"
  config?: WorkflowSendEmailConfig | null
}

export interface WorkflowDelayStep {
  key: string
  type: "DELAY"
  config?: WorkflowDelayConfig | null
}

export interface WorkflowWaitForEventStep {
  key: string
  type: "WAIT_FOR_EVENT"
  config?: WorkflowWaitForEventConfig | null
}

export interface WorkflowConditionStep {
  key: string
  type: "CONDITION"
  config?: WorkflowRuleSet | null
}

export interface WorkflowUpdateContactStep {
  key: string
  type: "UPDATE_CONTACT"
  config?: WorkflowUpdateContactConfig | null
}

export interface WorkflowAddToAudienceStep {
  key: string
  type: "ADD_TO_AUDIENCE"
  config?: WorkflowAudienceConfig | null
}

export interface WorkflowRemoveFromAudienceStep {
  key: string
  type: "REMOVE_FROM_AUDIENCE"
  config?: WorkflowAudienceConfig | null
}

export interface WorkflowDeleteContactStep {
  key: string
  type: "DELETE_CONTACT"
  config?: Record<string, never> | null
}

export interface WorkflowSplitStep {
  key: string
  type: "SPLIT"
  config?: WorkflowSplitConfig | null
}

export interface WorkflowWebhookStep {
  key: string
  type: "WEBHOOK"
  config?: WorkflowWebhookConfig | null
}

export interface WorkflowExitStep {
  key: string
  type: "EXIT"
  config?: WorkflowExitConfig | null
}

export type WorkflowStep =
  | WorkflowSendEmailStep
  | WorkflowDelayStep
  | WorkflowWaitForEventStep
  | WorkflowConditionStep
  | WorkflowUpdateContactStep
  | WorkflowAddToAudienceStep
  | WorkflowRemoveFromAudienceStep
  | WorkflowDeleteContactStep
  | WorkflowSplitStep
  | WorkflowWebhookStep
  | WorkflowExitStep

export type WorkflowStepType = WorkflowStep["type"]

export interface WorkflowEdge {
  from: string
  to: string
  type: string
}

export interface Workflow {
  id: string
  projectId: string
  name: string
  status: WorkflowStatus
  emailType: WorkflowEmailType
  ignoreFrequencyLimit: boolean
  trigger: WorkflowTrigger
  entry: WorkflowEntry | null
  exitRules: WorkflowExitRule[]
  timezone: WorkflowTimezone | null
  sendWindow: WorkflowSendWindow | null
  steps: WorkflowStep[]
  edges: WorkflowEdge[]
  layout: Record<string, WorkflowLayoutPosition> | null
  audienceId: string | null
  topicId: string | null
  publishedVersionId: string | null
  firstExecutionAt: string | null
  createdAt: string
  updatedAt: string
}

export interface WorkflowSummary extends Workflow {
  blockedExecutionCount: number
  publishedEmailType: WorkflowEmailType | null
}

export interface WorkflowPublishedVersion extends Pick<
  Workflow,
  | "id"
  | "emailType"
  | "trigger"
  | "entry"
  | "exitRules"
  | "timezone"
  | "sendWindow"
  | "steps"
  | "edges"
  | "layout"
  | "createdAt"
> {
  number: number
}

export interface WorkflowDetail extends WorkflowSummary {
  hasUnpublishedChanges: boolean
  publishedVersion: WorkflowPublishedVersion | null
}

export interface UpdateWorkflowOptions {
  name?: string
  emailType?: WorkflowEmailType
  ignoreFrequencyLimit?: boolean
  trigger?: WorkflowTrigger
  entry?: WorkflowEntry | null
  exitRules?: WorkflowExitRule[]
  timezone?: WorkflowTimezone | null
  sendWindow?: WorkflowSendWindow | null
  steps?: WorkflowStep[]
  edges?: WorkflowEdge[]
  layout?: Record<string, WorkflowLayoutPosition> | null
  audienceId?: string | null
  topicId?: string | null
  expectedUpdatedAt?: string
}

export interface CreateWorkflowOptions extends Omit<UpdateWorkflowOptions, 'expectedUpdatedAt'> {
  name: string
  trigger: WorkflowTrigger
}

export interface DuplicateWorkflowOptions {
  name?: string
}

export interface ResumeWorkflowOptions {
  pending: WorkflowPendingAction
}

export interface ListWorkflowsOptions extends PaginationOptions {
  search?: string
  status?: WorkflowStatus
}

export type ListWorkflowsResponse = ListResponse<WorkflowSummary>

export interface WorkflowVariantStats {
  variant: string
  metrics: Record<string, number>
}

export interface WorkflowStepStats {
  stepKey: string
  metrics: Record<string, number>
  variants: WorkflowVariantStats[]
  winner: string | null
}

export interface WorkflowStats {
  workflowId: string
  totals: Record<string, number>
  steps: WorkflowStepStats[]
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  workflowVersionId: string | null
  contactId: string
  contactEmail: string | null
  triggerEventId: string | null
  status: WorkflowExecutionStatus
  currentStepKey: string | null
  resumeAt: string | null
  waitEventName: string | null
  pendingEdge: string | null
  entryKey: string
  isTest: boolean
  context: Record<string, unknown>
  depth: number
  blockedReason: string | null
  blockedAt: string | null
  exitReason: string | null
  error: string | null
  startedAt: string
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface WorkflowExecutionStep {
  id: string
  executionId: string
  stepKey: string
  type: string
  status: WorkflowExecutionStepStatus
  skipReason: string | null
  attemptCount: number
  startedAt: string
  completedAt: string | null
  output: unknown
  error: string | null
}

export interface WorkflowExecutionDetail extends WorkflowExecution {
  steps: WorkflowExecutionStep[]
}

export interface ListWorkflowExecutionsOptions extends PaginationOptions {
  status?: WorkflowExecutionStatus
}

export type ListWorkflowExecutionsResponse = ListResponse<WorkflowExecution>

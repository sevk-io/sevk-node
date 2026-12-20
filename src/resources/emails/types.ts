export type EmailStatus =
  | "PENDING"
  | "SCHEDULED"
  | "SENT"
  | "DELIVERED"
  | "BOUNCED"
  | "OPENED"
  | "COMPLAINT"
  | "FAILED"
  | "SUPPRESSED"
  | "CANCELLED"
export type EmailType = "MARKETING" | "TRANSACTIONAL"

export interface EmailAttachment {
  filename: string
  content: string
  contentType: string
  contentId?: string
}

export type EmailHeaders = Record<string, string>

export interface EmailContentOptions {
  from: string
  subject: string
  html?: string | null
  text?: string | null
  markup?: string
  replyTo?: string | string[]
  cc?: string | string[]
  bcc?: string | string[]
  attachments?: EmailAttachment[]
  openTracking?: boolean | null
  clickTracking?: boolean | null
  headers?: EmailHeaders
}

export type EmailBodyOptions =
  | { html: string, text?: string | null, markup?: string }
  | { html?: string | null, text: string, markup?: string }
  | { html?: string | null, text?: string | null, markup: string }

export type SendEmailOptions = EmailContentOptions & EmailBodyOptions & {
  to: string | string[]
  scheduledAt?: string
}

export interface UpdateScheduledEmailOptions {
  scheduledAt: string
}

export type SendEmailBatchItem = EmailContentOptions & EmailBodyOptions & {
  to: string
}

export interface SendEmailBatchOptions {
  emails: SendEmailBatchItem[]
}

export interface SendEmailResponse {
  ids: string[]
}

export interface EmailReference {
  id: string
  messageId: string | null
  subject: string | null
  to: string | null
  from: string | null
  status: EmailStatus
  createdAt: string
  broadcastId: string | null
  contactId: string | null
}

export interface Email extends EmailReference {
  providerMessageId: string | null
  html: string | null
  text: string | null
  type: EmailType
  userAgent: string | null
  broadcastVariantId: string | null
  workflowId: string | null
  workflowExecutionId: string | null
  workflowStepKey: string | null
  projectId: string
  openedAt: string | null
  clickedAt: string | null
  unsubscribedAt: string | null
  scheduledAt: string | null
  cancelledAt: string | null
  updatedAt: string
}

export interface SendOptions {
  idempotencyKey?: string
}

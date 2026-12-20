import { render } from "../../markup"
import type {
  EmailContentOptions,
  SendEmailBatchOptions,
  SendEmailOptions
} from "./types"

type WireEmailPayload = Omit<EmailContentOptions, "markup"> & Pick<SendEmailOptions, "to" | "scheduledAt">

export function toWirePayload(data: SendEmailOptions): WireEmailPayload {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return data as unknown as WireEmailPayload
  }
  const { markup, ...rest } = data
  const html = markup ? render(markup) : data.html

  return {
    ...rest,
    ...(html !== undefined && { html })
  }
}

export function toBatchWirePayload(data: SendEmailBatchOptions): unknown {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return data
  }

  return {
    ...data,
    emails: Array.isArray(data.emails) ? data.emails.map(toWirePayload) : data.emails
  }
}

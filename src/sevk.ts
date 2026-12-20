import { Client } from "./client"
import type { SevkOptions } from "./client-options"
import { Activity } from "./resources/activity"
import { Audiences } from "./resources/audiences"
import { Broadcasts } from "./resources/broadcasts"
import { Contacts } from "./resources/contacts"
import { Domains } from "./resources/domains"
import { Emails } from "./resources/emails"
import { Events } from "./resources/events"
import { Inbound } from "./resources/inbound"
import { Outbound } from "./resources/outbound"
import { Segments } from "./resources/segments"
import { Subscriptions } from "./resources/subscriptions"
import { Templates } from "./resources/templates"
import { Topics } from "./resources/topics"
import { Usage } from "./resources/usage"
import { Webhooks } from "./resources/webhooks"
import { Workflows } from "./resources/workflows"

export class Sevk {
  public readonly emails: Emails
  public readonly contacts: Contacts
  public readonly audiences: Audiences
  public readonly templates: Templates
  public readonly topics: Topics
  public readonly segments: Segments
  public readonly broadcasts: Broadcasts
  public readonly domains: Domains
  public readonly subscriptions: Subscriptions
  public readonly webhooks: Webhooks
  public readonly activity: Activity
  public readonly inbound: Inbound
  public readonly outbound: Outbound
  public readonly usage: Usage
  public readonly events: Events
  public readonly workflows: Workflows

  /** Create a client for the sevk API. */
  constructor(apiKey: string, options?: SevkOptions) {
    const client = new Client(apiKey, options)
    this.emails = new Emails(client)
    this.contacts = new Contacts(client)
    this.audiences = new Audiences(client)
    this.templates = new Templates(client)
    this.topics = new Topics(client)
    this.segments = new Segments(client)
    this.broadcasts = new Broadcasts(client)
    this.domains = new Domains(client)
    this.subscriptions = new Subscriptions(client)
    this.webhooks = new Webhooks(client)
    this.activity = new Activity(client)
    this.inbound = new Inbound(client)
    this.outbound = new Outbound(client)
    this.usage = new Usage(client)
    this.events = new Events(client)
    this.workflows = new Workflows(client)
  }
}

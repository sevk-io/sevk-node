import { BaseResource } from "./base"
import type { FreeAllowance } from "./free-allowance"
import type { InboundAllowance } from "./inbound/types"
import type { OutboundAllowance } from "./outbound"

export interface InboundUsage extends InboundAllowance {
  emailsCount: number
  resetAt: string | null
}

export interface OutboundUsage extends OutboundAllowance {
  resetAt: string | null
}

export interface AutomationUsage {
  activeWorkflowCount: number
  activeWorkflowLimit: number | null
  workflowStepLimit: number
  monthlyEmailLimit: number | null
  monthlyEmailsUsed: number
  freeRuns: FreeAllowance
  paidRunsUsed: number
  dailyEventLimit: number | null
  dailyEventsUsed: number | null
  contactDailyEmailLimit: number | null
}

export interface ProjectUsage {
  projectId: string
  projectName: string
  audienceLimit: number | null
  contactLimit: number | null
  broadcastLimit: number | null
  domainLimit: number | null
  webhookLimit: number | null
  storageLimit: string | null
  storageUsed: string
  audiencesCount: number
  contactsCount: number
  broadcastsCount: number
  monthlyBroadcastsUsed: number
  domainsCount: number
  webhooksCount: number
  inboundEmailsCount: number
  inbound: InboundUsage
  outbound: OutboundUsage
  automation: AutomationUsage
}

export class Usage extends BaseResource {
  /** Get the usage and limits of the project. */
  async get(): Promise<ProjectUsage> {
    return this.client.get<ProjectUsage>("/usage")
  }
}

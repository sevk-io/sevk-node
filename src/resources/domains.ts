import { BaseResource } from "./base"
import type { DeleteResponse } from "./delete-response"
import type { ListResponse } from "./list-response"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export type DomainTlsPolicy = "OPTIONAL" | "REQUIRE"

export interface DomainSummary {
  id: string
  domain: string
  email: string
  senderName: string | null
  region: string
  verified: boolean
  clickTracking: boolean
  openTracking: boolean
  tlsPolicy: DomainTlsPolicy
  inboundEnabled: boolean
  inboundVerified: boolean
  inboundPrefix: string
  projectId: string
  createdAt: string
  updatedAt: string
}

export type DomainRead = DomainSummary & {
  verificationToken?: string
  dkimTokens?: string[]
  dnsRecords?: DnsRecord[]
}

export interface CreateDomainOptions {
  domain: string
  email: string
  senderName?: string
  region?: string
}

export interface UpdateDomainOptions {
  email?: string
  senderName?: string
  clickTracking?: boolean
  openTracking?: boolean
  tlsPolicy?: DomainTlsPolicy
  inboundEnabled?: boolean
  inboundPrefix?: string
}

export interface DnsRecord {
  type: "CNAME" | "TXT" | "MX"
  name: string
  fqdn: string
  value: string
}

export interface InboundMxRecord {
  exchange: string
  priority: number
}

export type InboundVerifyResult = DomainRead & {
  inboundMxResolved: InboundMxRecord[]
  inboundExpectedTarget: string
}

export interface ListDomainsOptions extends PaginationOptions {
  verified?: boolean
}

export type ListDomainsResponse = ListResponse<DomainSummary>

export class Domains extends BaseResource {
  /** List domains. */
  async list(options?: ListDomainsOptions): Promise<ListDomainsResponse> {
    return this.client.get<ListDomainsResponse>("/domains", options)
  }

  /** Get a domain. */
  async get(id: string): Promise<DomainRead> {
    return this.client.get<DomainRead>(path`/domains/${id}`)
  }

  /** Add a sending or receiving domain. */
  async create(data: CreateDomainOptions): Promise<DomainRead> {
    return this.client.post<DomainRead>("/domains", data)
  }

  /** Update a domain. */
  async update(id: string, data: UpdateDomainOptions): Promise<DomainRead> {
    return this.client.put<DomainRead>(path`/domains/${id}`, data)
  }

  /** Delete a domain. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/domains/${id}`)
  }

  /** Verify the sending DNS records of a domain. */
  async verify(id: string): Promise<DomainRead> {
    return this.client.post<DomainRead>(path`/domains/${id}/verify`)
  }

  /** Verify the inbound MX record and the ownership TXT record of a domain. */
  async verifyInbound(id: string): Promise<InboundVerifyResult> {
    return this.client.post<InboundVerifyResult>(
      path`/domains/${id}/inbound/verify`
    )
  }

  /** Get the DNS records a domain needs. */
  async dnsRecords(id: string): Promise<{ items: DnsRecord[] }> {
    return this.client.get<{ items: DnsRecord[] }>(path`/domains/${id}/dns-records`)
  }

  /** List the regions available for sending. */
  async regions(): Promise<{ items: string[] }> {
    return this.client.get("/domains/regions")
  }
}

import { BaseResource } from "./base"
import type { DeleteResponse } from "./delete-response"
import type {
  AddInboundBlocklistOptions,
  CreateInboundRouteOptions,
  InboundAttachmentDownload,
  InboundBlocklistEntry,
  InboundBlocklistListPage,
  InboundEmail,
  InboundListPage,
  InboundQuota,
  InboundRoute,
  InboundRouteListPage,
  InboundSecurityConfig,
  InboundStats,
  ListInboundBlocklistOptions,
  ListInboundOptions,
  ListInboundRouteOptions,
  UpdateInboundQuotaOptions,
  UpdateInboundRouteOptions,
  UpdateInboundSecurityOptions
} from "./inbound/types"
import { path } from "./path"

export * from "./inbound/types"

export class Inbound extends BaseResource {
  /** List received emails. */
  async list(options: ListInboundOptions = {}): Promise<InboundListPage> {
    return this.client.get("/inbound", options)
  }

  /** Get a received email. */
  async get(id: string): Promise<InboundEmail> {
    return this.client.get(path`/inbound/${id}`)
  }

  /** Delete a received email. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/inbound/${id}`)
  }

  /** Get inbound totals. */
  async stats(options?: { domainId?: string }): Promise<InboundStats> {
    return this.client.get("/inbound/stats", options)
  }

  /** Get a download URL for an attachment. */
  async downloadAttachment(
    inboundEmailId: string,
    attachmentId: string
  ): Promise<InboundAttachmentDownload> {
    return this.client.get(
      path`/inbound/${inboundEmailId}/attachments/${attachmentId}/download`
    )
  }

  /** List inbound routes. */
  async listRoutes(
    options: ListInboundRouteOptions = {}
  ): Promise<InboundRouteListPage> {
    return this.client.get("/inbound-settings/routes", options)
  }

  /** Get an inbound route. */
  async getRoute(id: string): Promise<InboundRoute> {
    return this.client.get(path`/inbound-settings/routes/${id}`)
  }

  /** Create an inbound route. */
  async createRoute(data: CreateInboundRouteOptions): Promise<InboundRoute> {
    return this.client.post("/inbound-settings/routes", data)
  }

  /** Update an inbound route. */
  async updateRoute(
    id: string,
    data: UpdateInboundRouteOptions
  ): Promise<InboundRoute> {
    return this.client.put(path`/inbound-settings/routes/${id}`, data)
  }

  /** Delete an inbound route. */
  async deleteRoute(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(
      path`/inbound-settings/routes/${id}`
    )
  }

  /** List blocked senders. */
  async listBlocklist(
    options: ListInboundBlocklistOptions = {}
  ): Promise<InboundBlocklistListPage> {
    return this.client.get("/inbound-settings/blocklist", options)
  }

  /** Block a sender. */
  async addBlocklistEntry(
    data: AddInboundBlocklistOptions
  ): Promise<InboundBlocklistEntry> {
    return this.client.post("/inbound-settings/blocklist", data)
  }

  /** Unblock a sender. */
  async removeBlocklistEntry(
    id: string
  ): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(
      path`/inbound-settings/blocklist/${id}`
    )
  }

  /** Get the inbound quota. */
  async getQuota(): Promise<InboundQuota> {
    return this.client.get("/inbound-settings/quota")
  }

  /** Set the inbound monthly limit. */
  async updateQuota(data: UpdateInboundQuotaOptions): Promise<InboundQuota> {
    return this.client.put("/inbound-settings/quota", data)
  }

  /** Resume inbound after a quota pause. */
  async resumeQuota(): Promise<InboundQuota> {
    return this.client.post("/inbound-settings/quota/resume")
  }

  /** Get the inbound security settings of a domain. */
  async getSecurityConfig(domainId: string): Promise<InboundSecurityConfig> {
    return this.client.get(path`/inbound-settings/security/${domainId}`)
  }

  /** Update the inbound security settings of a domain. */
  async updateSecurityConfig(
    domainId: string,
    data: UpdateInboundSecurityOptions
  ): Promise<InboundSecurityConfig> {
    return this.client.put(path`/inbound-settings/security/${domainId}`, data)
  }
}

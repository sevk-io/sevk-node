import { BaseResource } from "./base"
import type {
  Broadcast,
  BroadcastAnalytics,
  BroadcastCostEstimate,
  BroadcastRecipientEstimate,
  BroadcastRecipientEstimateInput,
  BroadcastStatusResponse,
  BroadcastSummary,
  BroadcastWithVariants,
  CreateBroadcastOptions,
  ListActiveBroadcastsOptions,
  ListActiveBroadcastsResponse,
  ListBroadcastEmailsResponse,
  ListBroadcastsOptions,
  ListBroadcastsResponse,
  UpdateBroadcastOptions
} from "./broadcasts/types"
import type { DeleteResponse } from "./delete-response"
import type { SendOptions } from "./emails/types"
import type { PaginationOptions } from "./pagination-options"
import { path } from "./path"

export * from "./broadcasts/types"

export class Broadcasts extends BaseResource {
  /** List broadcasts. */
  async list(options?: ListBroadcastsOptions): Promise<ListBroadcastsResponse> {
    return this.client.get<ListBroadcastsResponse>("/broadcasts", options)
  }

  /** Create a draft broadcast. */
  async create(data: CreateBroadcastOptions): Promise<BroadcastWithVariants> {
    return this.client.post<BroadcastWithVariants>("/broadcasts", data)
  }

  /** Get a broadcast. */
  async get(id: string): Promise<Broadcast> {
    return this.client.get<Broadcast>(path`/broadcasts/${id}`)
  }

  /** Update a draft broadcast. */
  async update(
    id: string,
    data: UpdateBroadcastOptions
  ): Promise<BroadcastWithVariants> {
    return this.client.put<BroadcastWithVariants>(path`/broadcasts/${id}`, data)
  }

  /** Delete a broadcast. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(
      path`/broadcasts/${id}`
    )
  }

  /** Send a broadcast now or at its scheduled time. */
  async send(id: string): Promise<BroadcastSummary> {
    return this.client.post<BroadcastSummary>(path`/broadcasts/${id}/send`)
  }

  /** Cancel a scheduled, starting or sending broadcast. */
  async cancel(id: string): Promise<BroadcastSummary> {
    return this.client.post<BroadcastSummary>(path`/broadcasts/${id}/cancel`)
  }

  /** Send a test copy of a broadcast. */
  async test(
    id: string,
    data: { emails: string[] },
    options?: SendOptions
  ): Promise<{ testEmailCount: number, message: 'Test emails queued for delivery' }> {
    return this.client.post(
      path`/broadcasts/${id}/test`,
      data,
      this.idempotencyHeaders(options?.idempotencyKey)
    )
  }

  /** Get the analytics of a broadcast. */
  async analytics(id: string): Promise<BroadcastAnalytics> {
    return this.client.get<BroadcastAnalytics>(path`/broadcasts/${id}/analytics`)
  }

  /** Get the sending progress of a broadcast. */
  async status(id: string): Promise<BroadcastStatusResponse> {
    return this.client.get<BroadcastStatusResponse>(path`/broadcasts/${id}/status`)
  }

  /** List the emails a broadcast produced. */
  async emails(
    id: string,
    options?: PaginationOptions
  ): Promise<ListBroadcastEmailsResponse> {
    return this.client.get<ListBroadcastEmailsResponse>(
      path`/broadcasts/${id}/emails`,
      options
    )
  }

  /** Estimate the cost of sending a broadcast. */
  async estimateCost(id: string): Promise<BroadcastCostEstimate> {
    return this.client.get<BroadcastCostEstimate>(
      path`/broadcasts/${id}/estimate-cost`
    )
  }

  /** Count the recipients a broadcast target resolves to. */
  async estimateRecipients(
    data: BroadcastRecipientEstimateInput
  ): Promise<BroadcastRecipientEstimate> {
    return this.client.post<BroadcastRecipientEstimate>(
      "/broadcasts/estimate-recipients",
      data
    )
  }

  /** List the broadcasts that are starting, sending or cancelling. */
  async active(
    options?: ListActiveBroadcastsOptions
  ): Promise<ListActiveBroadcastsResponse> {
    return this.client.get<ListActiveBroadcastsResponse>(
      "/broadcasts/active",
      options
    )
  }
}

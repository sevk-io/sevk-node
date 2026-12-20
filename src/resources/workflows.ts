import type { Client } from "../client"
import { BaseResource } from "./base"
import type { DeleteResponse } from "./delete-response"
import { WorkflowExecutions } from "./workflows/executions"
import type {
  CreateWorkflowOptions,
  DuplicateWorkflowOptions,
  ListWorkflowsOptions,
  ListWorkflowsResponse,
  ResumeWorkflowOptions,
  UpdateWorkflowOptions,
  Workflow,
  WorkflowDetail,
  WorkflowStats
} from "./workflows/types"
import { path } from "./path"

export { WorkflowExecutions } from "./workflows/executions"
export * from "./workflows/types"

export class Workflows extends BaseResource {
  public readonly executions: WorkflowExecutions

  constructor(client: Client) {
    super(client)
    this.executions = new WorkflowExecutions(client)
  }

  /** List workflows. */
  async list(options?: ListWorkflowsOptions): Promise<ListWorkflowsResponse> {
    return this.client.get<ListWorkflowsResponse>("/workflows", options)
  }

  /** Create a draft workflow. */
  async create(data: CreateWorkflowOptions): Promise<Workflow> {
    return this.client.post<Workflow>("/workflows", data)
  }

  /** Get a workflow. */
  async get(id: string): Promise<WorkflowDetail> {
    return this.client.get<WorkflowDetail>(path`/workflows/${id}`)
  }

  /** Update the draft of a workflow. */
  async update(id: string, data: UpdateWorkflowOptions): Promise<Workflow> {
    return this.client.put<Workflow>(path`/workflows/${id}`, data)
  }

  /** Delete a workflow. */
  async delete(id: string): Promise<DeleteResponse> {
    return this.client.delete<DeleteResponse>(path`/workflows/${id}`)
  }

  /** Duplicate a workflow into a new draft. */
  async duplicate(id: string, data?: DuplicateWorkflowOptions): Promise<Workflow> {
    return this.client.post<Workflow>(path`/workflows/${id}/duplicate`, data)
  }

  /** Publish the draft of a workflow. */
  async publish(id: string): Promise<Workflow> {
    return this.client.post<Workflow>(path`/workflows/${id}/publish`)
  }

  /** Pause a workflow. */
  async pause(id: string): Promise<Workflow> {
    return this.client.post<Workflow>(path`/workflows/${id}/pause`)
  }

  /** Resume a paused workflow. */
  async resume(id: string, data: ResumeWorkflowOptions): Promise<Workflow> {
    return this.client.post<Workflow>(path`/workflows/${id}/resume`, data)
  }

  /** Archive a workflow. */
  async archive(id: string): Promise<Workflow> {
    return this.client.post<Workflow>(path`/workflows/${id}/archive`)
  }

  /** Get the counters of a workflow. */
  async stats(id: string): Promise<WorkflowStats> {
    return this.client.get<WorkflowStats>(path`/workflows/${id}/stats`)
  }
}

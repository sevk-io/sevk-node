import { BaseResource } from "../base"
import { path } from "../path"
import type {
  ListWorkflowExecutionsOptions,
  ListWorkflowExecutionsResponse,
  WorkflowExecution,
  WorkflowExecutionDetail
} from "./types"

export class WorkflowExecutions extends BaseResource {
  /** List the executions of a workflow. */
  async list(
    workflowId: string,
    options?: ListWorkflowExecutionsOptions
  ): Promise<ListWorkflowExecutionsResponse> {
    return this.client.get<ListWorkflowExecutionsResponse>(
      path`/workflows/${workflowId}/executions`,
      options
    )
  }

  /** Get an execution. */
  async get(
    workflowId: string,
    executionId: string
  ): Promise<WorkflowExecutionDetail> {
    return this.client.get<WorkflowExecutionDetail>(
      path`/workflows/${workflowId}/executions/${executionId}`
    )
  }

  /** Cancel an execution. */
  async cancel(
    workflowId: string,
    executionId: string
  ): Promise<WorkflowExecution> {
    return this.client.post<WorkflowExecution>(
      path`/workflows/${workflowId}/executions/${executionId}/cancel`
    )
  }

  /** Retry a failed execution. */
  async retry(
    workflowId: string,
    executionId: string
  ): Promise<WorkflowExecution> {
    return this.client.post<WorkflowExecution>(
      path`/workflows/${workflowId}/executions/${executionId}/retry`
    )
  }
}

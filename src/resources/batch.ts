export interface BatchItemError {
  code: string
  message: string
  fields?: Record<string, string[]>
}

export interface BatchItemFailure {
  error: BatchItemError
}

export type BatchItemResult<T> =
  | (T & { error?: never })
  | (BatchItemFailure & { [K in keyof T]?: never })

export interface BatchResponse<T> {
  results: Array<BatchItemResult<T>>
  successCount: number
  failedCount: number
}

export type SendBatchResponse = BatchResponse<{ id: string }>

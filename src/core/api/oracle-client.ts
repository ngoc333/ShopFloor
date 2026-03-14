import { requestJson } from '@/core/api/http-client'

interface OracleParameter {
  value?: string | number | boolean | null
  type: 'IN' | 'OUT'
  dataType?: 'CURSOR'
}

interface OracleResponse<TData = unknown> {
  success: boolean
  data: TData
  error?: {
    message?: string
    details?: string | null
  }
}

interface CallProcedureRequest {
  dbName: string
  packageName: string
  procedureName: string
  params: Record<string, OracleParameter>
}

export type OracleRow = Record<string, unknown>

export async function callProcedure<TData = unknown>(request: CallProcedureRequest) {
  const response = await requestJson<OracleResponse<TData>>('/api/call-procedure', {
    method: 'POST',
    body: JSON.stringify(request),
    logMeta: {
      eventBase: 'api.oracle',
      context: {
        dbName: request.dbName,
        packageName: request.packageName,
        procedureName: request.procedureName,
        params: Object.keys(request.params),
      },
    },
  })

  if (!response.success) {
    throw new Error(
      response.error?.message
        ? `Oracle procedure call failed: ${response.error.message}`
        : 'Oracle procedure call failed.',
    )
  }

  return response.data
}

export function inParam(value: string | number | boolean | null | undefined): OracleParameter {
  return { value: value ?? null, type: 'IN' }
}

export function outCursorParam(): OracleParameter {
  return { type: 'OUT', dataType: 'CURSOR' }
}

export function getFirstArray(data: unknown): OracleRow[] {
  if (Array.isArray(data)) {
    return data as OracleRow[]
  }

  if (!data || typeof data !== 'object') {
    return []
  }

  for (const value of Object.values(data)) {
    if (Array.isArray(value)) {
      return value as OracleRow[]
    }
  }

  return []
}

export function getAllArrays(data: unknown): OracleRow[][] {
  if (Array.isArray(data)) {
    return [data as OracleRow[]]
  }

  if (!data || typeof data !== 'object') {
    return []
  }

  return Object.values(data).filter(Array.isArray) as OracleRow[][]
}

import { apiConfig } from '@/core/api/api-config'
import { callProcedure, getAllArrays, getFirstArray, inParam, outCursorParam } from '@/core/api/oracle-client'
import { logger } from '@/core/logging/logger'
import type { DsfNosBoard } from '@/features/dsf-nos/dsfNos.types'

const DEFAULT_METRIC_LABELS = {
  output: 'Actual',
  quality: 'D.Plan',
  downtime: 'R.Plan',
  rate: 'Rate',
} as const

function toMetricValue(value: unknown, fallback = '000') {
  const text = String(value ?? '').trim()
  return text || fallback
}

async function getDsfNosBoardLive(lineCode: string, lineName: string): Promise<DsfNosBoard> {
  const [modelData, productionData] = await Promise.all([
    callProcedure({
      dbName: apiConfig.dsfNosDbName,
      packageName: 'MES.PKG_SMT_PHUOC',
      procedureName: 'SP_SMT_TEST',
      params: {
        ARG_QTYPE: inParam('Q'),
        ARG_LINE_CD: inParam(lineCode),
        ARG_MLINE_CD: inParam('001'),
        OUT_CURSOR: outCursorParam(),
      },
    }),
    callProcedure({
      dbName: apiConfig.dsfNosDbName,
      packageName: 'MES.PKG_SMT_PHUOC',
      procedureName: 'SP_SMT_PROD_MDI_V2',
      params: {
        ARG_TYPE: inParam('PROD'),
        ARG_LINE_CD: inParam(lineCode),
        ARG_MLINE_CD: inParam('001'),
        OUT_CURSOR: outCursorParam(),
        OUT_CURSOR2: outCursorParam(),
      },
    }),
  ])

  const productionTables = getAllArrays(productionData)
  const dataTable = productionTables[0] ?? []
  const textTable = productionTables[1] ?? []
  const firstDataRow = dataTable[0] ?? {}
  const firstTextRow = textTable[0] ?? {}
  const modelRows = getFirstArray(modelData)

  const modelCount = modelRows.length
  const output = toMetricValue(firstDataRow.PROD_QTY, String(modelCount))
  const quality = toMetricValue(firstDataRow.PLAN_QTY, '0')
  const downtime = toMetricValue(firstDataRow.RPLAN, '0')
  const rate = toMetricValue(firstDataRow.RATE, '0%')
  const rateColor = String(firstDataRow.BCOLOR ?? '').toUpperCase() === 'RED' ? 'warning' : 'info'
  const models = modelRows.map((row) => ({
    miniLineCode: String(row.LINE ?? '').trim(),
    modelName: String(row.MODEL ?? '').trim() || 'Unknown model',
  }))

  return {
    lineCode,
    lineName,
    metrics: [
      {
        key: 'output',
        label: toMetricValue(firstTextRow.PROD_QTY, DEFAULT_METRIC_LABELS.output),
        value: output,
        tone: 'info',
      },
      {
        key: 'quality',
        label: toMetricValue(firstTextRow.PLAN_QTY, DEFAULT_METRIC_LABELS.quality),
        value: quality,
        tone: 'info',
      },
      {
        key: 'downtime',
        label: toMetricValue(firstTextRow.RPLAN, DEFAULT_METRIC_LABELS.downtime),
        value: downtime,
        tone: 'info',
      },
      {
        key: 'rate',
        label: toMetricValue(firstTextRow.RATE, DEFAULT_METRIC_LABELS.rate),
        value: rate,
        tone: rateColor,
      },
    ],
    models,
  }
}

function getDsfNosBoardMock(lineCode: string, lineName: string): DsfNosBoard {
  return {
    lineCode,
    lineName,
    metrics: [
      { key: 'output', label: DEFAULT_METRIC_LABELS.output, value: '1248', tone: 'info' },
      { key: 'quality', label: DEFAULT_METRIC_LABELS.quality, value: '2,016 Prs', tone: 'info' },
      { key: 'downtime', label: DEFAULT_METRIC_LABELS.downtime, value: '1,745 Prs', tone: 'info' },
      { key: 'rate', label: DEFAULT_METRIC_LABELS.rate, value: '101.2%', tone: 'warning' },
    ],
    models: [
      { miniLineCode: '1', modelName: 'VOMERO 18 (M)' },
      { miniLineCode: '2', modelName: 'VOMERO 18 (M)' },
      { miniLineCode: '3', modelName: 'VOMERO PLUS (W)' },
      { miniLineCode: '4', modelName: 'VOMERO PLUS (M)' },
    ],
  }
}

export async function getDsfNosBoard(lineCode: string, lineName: string): Promise<DsfNosBoard> {
  if (apiConfig.useMockApi) {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return getDsfNosBoardMock(lineCode, lineName)
  }

  try {
    return await getDsfNosBoardLive(lineCode, lineName)
  } catch (error) {
    logger.error({
      message: 'DSF NOS live API failed.',
      screenKey: 'dsfNos.main4Line',
      context: {
        error: error instanceof Error ? error.message : 'Unknown error',
        dbName: apiConfig.dsfNosDbName,
        lineCode,
      },
    })

    if (apiConfig.fallbackToMockOnApiError) {
      logger.warn({
        message: 'DSF NOS falling back to mock data.',
        screenKey: 'dsfNos.main4Line',
        context: { lineCode },
      })
      return getDsfNosBoardMock(lineCode, lineName)
    }

    throw error
  }
}

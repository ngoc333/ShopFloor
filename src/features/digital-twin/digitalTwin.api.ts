import { apiConfig } from '@/core/api/api-config'
import { callProcedure, getFirstArray, inParam, outCursorParam } from '@/core/api/oracle-client'
import { logger } from '@/core/logging/logger'
import type {
  DigitalTwinCell,
  DigitalTwinFactoryMatrix,
  DigitalTwinLineGroup,
  DigitalTwinPhaseKey,
  DigitalTwinStationRow,
  DigitalTwinStatusColor,
  DigitalTwinStatus,
} from '@/features/digital-twin/digitalTwin.types'

interface MasterRow {
  FACTORY?: unknown
  LINE_CD?: unknown
  LINE_NM?: unknown
  FA_ERP_WC_CD?: unknown
  NUM_FGA?: unknown
  LINE_NO?: unknown
}

interface StatusRow {
  LINE_CD?: unknown
  NAME_CONTROL?: unknown
  QTY?: unknown
  STATUS?: unknown
}

const factoryOrder = ['F1', 'F2', 'F3', 'F4', 'F5', 'LT'] as const
const phaseKeys = ['pro', 'isb', 'pred', 'tms'] as const satisfies readonly DigitalTwinPhaseKey[]

function normalizeText(value: unknown) {
  return String(value ?? '').trim()
}

function parseInteger(value: unknown) {
  const parsed = Number.parseInt(String(value ?? '0'), 10)
  return Number.isNaN(parsed) ? 0 : parsed
}

function normalizeStatusColor(status: string): DigitalTwinStatusColor {
  const normalized = status.toUpperCase()
  if (normalized === 'RED') {
    return 'RED'
  }

  if (normalized === 'YELLOW') {
    return 'YELLOW'
  }

  if (normalized === 'GREEN') {
    return 'GREEN'
  }

  return 'SILVER'
}

function getPhaseLabel(phaseKey: DigitalTwinPhaseKey) {
  switch (phaseKey) {
    case 'pro':
      return 'Prod'
    case 'isb':
      return 'SB'
    case 'pred':
      return 'Pred'
    case 'tms':
      return 'TMS'
  }
}

function buildLineKey(factory: string, lineCd: string, faErpWcCd: string, lineIndex: number) {
  const linePrefix = lineCd.split('_')[0]

  if (factory.toUpperCase() === 'F1') {
    return `${linePrefix}_FGA${String(lineIndex).padStart(2, '0')}`
  }

  return `${linePrefix}_${faErpWcCd}${lineIndex}`
}

function formatLineName(lineName: string) {
  if (lineName.length === 2) {
    return `${lineName[0]}\n${lineName[1]}`
  }

  return lineName
}

function startOffset(lineCd: string) {
  return lineCd.toUpperCase() === 'FGA5L_2' || lineCd.toUpperCase() === 'FGA5M_2' ? 4 : 0
}

function groupStatus(cells: DigitalTwinCell[]): DigitalTwinStatusColor {
  if (cells.some((cell) => cell.status === 'RED')) {
    return 'RED'
  }

  if (cells.some((cell) => cell.status === 'YELLOW')) {
    return 'YELLOW'
  }

  if (cells.some((cell) => cell.status === 'GREEN')) {
    return 'GREEN'
  }

  return 'SILVER'
}

function createCells(keyBase: string): DigitalTwinCell[] {
  return phaseKeys.map((phaseKey) => ({
    key: `${keyBase}_${phaseKey.toUpperCase()}`,
    phaseKey,
    label: getPhaseLabel(phaseKey),
    qty: '',
    status: 'SILVER',
  }))
}

function buildFactoryMatrices(masterRows: MasterRow[]): DigitalTwinFactoryMatrix[] {
  const byFactory = new Map<string, MasterRow[]>()

  for (const row of masterRows) {
    const factoryCode = normalizeText(row.FACTORY).toUpperCase()
    if (!factoryCode) {
      continue
    }

    const current = byFactory.get(factoryCode) ?? []
    current.push(row)
    byFactory.set(factoryCode, current)
  }

  return factoryOrder.map((factoryCode) => {
    const rows = byFactory.get(factoryCode) ?? []
    const lineGroups: DigitalTwinLineGroup[] = rows.flatMap((row) => {
      const statusLineCode = normalizeText(row.LINE_CD) || normalizeText(row.LINE_NO)
      if (!statusLineCode) {
        return []
      }

      const navigationLineNo = normalizeText(row.LINE_NO) || statusLineCode
      const lineName = normalizeText(row.LINE_NM)
      const workCenterCode = normalizeText(row.FA_ERP_WC_CD)
      const lineCount = parseInteger(row.NUM_FGA)
      if (lineCount <= 0) {
        return []
      }

      const offset = startOffset(statusLineCode)
      const stations: DigitalTwinStationRow[] = Array.from({ length: lineCount }, (_, index) => {
        const displayIndex = offset + index + 1
        const keyBase = buildLineKey(factoryCode, statusLineCode, workCenterCode, displayIndex)

        return {
          displayIndex,
          cells: createCells(keyBase),
        }
      })

      return {
        factoryCode,
        statusLineCode,
        navigationLineNo,
        lineName: formatLineName(lineName),
        workCenterCode,
        overallStatus: 'GREEN',
        stations,
      }
    })

    return {
      factoryCode,
      title: factoryCode === 'LT' ? 'Long Thanh' : `Factory ${factoryCode.slice(1)}`,
      status: 'GREEN',
      lineGroups,
    }
  })
}

function applyStatus(factories: DigitalTwinFactoryMatrix[], statusRows: StatusRow[]) {
  const keyMap = new Map<string, DigitalTwinCell>()
  const lineToFactory = new Map<string, string>()

  for (const factory of factories) {
    for (const lineGroup of factory.lineGroups) {
      lineToFactory.set(lineGroup.statusLineCode.toUpperCase(), factory.factoryCode)

      for (const station of lineGroup.stations) {
        for (const cell of station.cells) {
          keyMap.set(cell.key.toUpperCase(), cell)
        }
      }
    }
  }

  const factoryPriorities = new Map<string, number>(factoryOrder.map((factoryCode) => [factoryCode, 1]))

  for (const row of statusRows) {
    const nameControl = normalizeText(row.NAME_CONTROL).toUpperCase()
    const qty = normalizeText(row.QTY)
    const status = normalizeText(row.STATUS).toUpperCase()
    const cell = keyMap.get(nameControl)

        if (cell) {
      cell.qty = qty
      cell.status = normalizeStatusColor(status)
    }

    if (!nameControl.endsWith('_PRO')) {
      continue
    }

    const lineCd = normalizeText(row.LINE_CD).toUpperCase()
    const resolvedFactory =
      ['FGA01', 'FGA02', 'FGA03', 'FGA04', 'FGA05', 'FGA06'].includes(lineCd)
        ? 'F1'
        : lineToFactory.get(lineCd)

    if (!resolvedFactory) {
      continue
    }

    const priority = status === 'RED' ? 3 : status === 'YELLOW' ? 2 : 1
    factoryPriorities.set(resolvedFactory, Math.max(factoryPriorities.get(resolvedFactory) ?? 1, priority))
  }

  for (const factory of factories) {
    for (const lineGroup of factory.lineGroups) {
      const cells = lineGroup.stations.flatMap((station) => station.cells)
      lineGroup.overallStatus = groupStatus(cells)
    }

    const priority = factoryPriorities.get(factory.factoryCode) ?? 1
    factory.status = priority === 3 ? 'RED' : priority === 2 ? 'YELLOW' : 'GREEN'
  }
}

async function getDigitalTwinStatusLive(): Promise<DigitalTwinStatus> {
  const [masterData, statusData] = await Promise.all([
    callProcedure({
      dbName: apiConfig.digitalTwinDbName,
      packageName: 'PKG_SMT_I_TMS',
      procedureName: 'MASTER_PLANT_SELECT',
      params: {
        ARG_QTYPE: inParam(''),
        OUT_CURSOR: outCursorParam(),
      },
    }),
    callProcedure({
      dbName: apiConfig.digitalTwinDbName,
      packageName: 'PKG_SMT_I_TMS',
      procedureName: 'MAIN_SELECT',
      params: {
        ARG_QTYPE: inParam(''),
        OUT_CURSOR: outCursorParam(),
      },
    }),
  ])

  const factories = buildFactoryMatrices(getFirstArray(masterData) as MasterRow[])
  applyStatus(factories, getFirstArray(statusData) as StatusRow[])

  return {
    factories,
    lastUpdatedAt: new Date().toISOString(),
  }
}

export async function getDigitalTwinStatus(): Promise<DigitalTwinStatus> {
  try {
    return await getDigitalTwinStatusLive()
  } catch (error) {
    logger.error({
      message: 'Digital Twin live API failed.',
      screenKey: 'digitalTwin.overview',
      context: {
        error: error instanceof Error ? error.message : 'Unknown error',
        dbName: apiConfig.digitalTwinDbName,
      },
    })

    throw error
  }
}

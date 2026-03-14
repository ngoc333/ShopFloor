export type DigitalTwinStatusColor = 'GREEN' | 'YELLOW' | 'RED' | 'SILVER'

export type DigitalTwinPhaseKey = 'pro' | 'isb' | 'pred' | 'tms'

export interface DigitalTwinCell {
  key: string
  phaseKey: DigitalTwinPhaseKey
  label: string
  qty: string
  status: DigitalTwinStatusColor
}

export interface DigitalTwinStationRow {
  displayIndex: number
  cells: DigitalTwinCell[]
}

export interface DigitalTwinLineGroup {
  factoryCode: string
  statusLineCode: string
  navigationLineNo: string
  lineName: string
  workCenterCode: string
  overallStatus: DigitalTwinStatusColor
  stations: DigitalTwinStationRow[]
}

export interface DigitalTwinFactoryMatrix {
  factoryCode: string
  title: string
  status: DigitalTwinStatusColor
  lineGroups: DigitalTwinLineGroup[]
}

export interface DigitalTwinStatus {
  factories: DigitalTwinFactoryMatrix[]
  lastUpdatedAt: string
}

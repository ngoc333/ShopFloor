export interface DsfNosMetric {
  key: 'output' | 'quality' | 'downtime' | 'rate'
  label: string
  value: string
  tone: 'info' | 'warning'
}

export interface DsfNosModel {
  miniLineCode: string
  modelName: string
}

export interface DsfNosBoard {
  lineCode: string
  lineName: string
  metrics: DsfNosMetric[]
  models: DsfNosModel[]
}

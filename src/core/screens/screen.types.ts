export interface ScreenDefinition {
  screenKey: string
  route: string
  title: string
  isActive: boolean
}

export interface ScreensConfig {
  screens: ScreenDefinition[]
}

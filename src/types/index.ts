export type TabId = 'home' | 'search' | 'routes' | 'saved' | 'profile'
export type Language = 'en' | 'kn' | 'hi'
export type Theme = 'light' | 'dark'

export interface DemoBus {
  id: string
  number: string
  name: string
  route: string
  stops: string[]
  x: number
  y: number
  accent: string
}

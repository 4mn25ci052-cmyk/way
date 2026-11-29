import type { DemoBus } from '../types'

export const demoBuses: DemoBus[] = [
  { id: 'mysore-city', number: 'D-01', name: 'Demo Bus – Mysore City', route: 'Central Mysore loop', stops: ['Mysore Railway Station', 'City Bus Stand', 'Devaraja Market'], x: 51, y: 48, accent: '#2f8f68' },
  { id: 'chamundi-hill', number: 'D-02', name: 'Demo Bus – Mysore to Chamundi Hill', route: 'City → Chamundi Hill', stops: ['Mysore Railway Station', 'Kuvempunagar', 'Chamundi Hill'], x: 71, y: 26, accent: '#d67b43' },
  { id: 'mysore-zoo', number: 'D-03', name: 'Demo Bus – Mysore to Zoo', route: 'City → Mysore Zoo', stops: ['City Bus Stand', 'Palace Road', 'Mysore Zoo'], x: 34, y: 35, accent: '#3578a9' },
  { id: 'mysore-palace', number: 'D-04', name: 'Demo Bus – Mysore to Palace', route: 'City → Mysore Palace', stops: ['Mysore Railway Station', 'Mysore Palace', 'City Bus Stand'], x: 59, y: 58, accent: '#9c5eb1' },
  { id: 'railway-station', number: 'D-05', name: 'Demo Bus – Mysore to Railway Station', route: 'City → Railway Station', stops: ['City Bus Stand', 'Mysore Railway Station', 'Vijayanagar'], x: 24, y: 59, accent: '#bb655f' },
  { id: 'vijayanagar', number: 'D-06', name: 'Demo Bus – Mysore to Vijayanagar', route: 'City → Vijayanagar', stops: ['City Bus Stand', 'Hebbal', 'Vijayanagar'], x: 30, y: 75, accent: '#5975b8' },
  { id: 'kuvempunagar', number: 'D-07', name: 'Demo Bus – Mysore to Kuvempunagar', route: 'City → Kuvempunagar', stops: ['City Bus Stand', 'Mysore Railway Station', 'Kuvempunagar'], x: 74, y: 66, accent: '#4b9b84' },
  { id: 'hebbal', number: 'D-08', name: 'Demo Bus – Mysore to Hebbal', route: 'City → Hebbal', stops: ['City Bus Stand', 'Vijayanagar', 'Hebbal'], x: 48, y: 18, accent: '#bb9152' },
  { id: 'hootagalli', number: 'D-09', name: 'Demo Bus – Mysore to Hootagalli', route: 'City → Hootagalli', stops: ['Mysore Railway Station', 'Vijayanagar', 'Hootagalli'], x: 15, y: 37, accent: '#647d80' },
  { id: 'bannimantap', number: 'D-10', name: 'Demo Bus – Mysore to Bannimantap', route: 'City → Bannimantap', stops: ['Mysore Railway Station', 'City Bus Stand', 'Bannimantap'], x: 62, y: 82, accent: '#c26b85' },
]

import { supabase } from '../lib/supabase'
import type { DemoBus } from '../types'

export type GpsStatus = 'LIVE' | 'DEMO' | 'STALE' | 'GPS UNAVAILABLE'
export type TrackingConnection = 'idle' | 'loading' | 'connected' | 'offline' | 'error'

export interface MapPoint {
  x: number
  y: number
}

export interface LiveBusLocation {
  busId: string
  busNumber?: string
  routeId?: string
  latitude: number
  longitude: number
  speed?: number | null
  heading?: number | null
  nextStop?: string | null
  lastUpdated: string
  trackingStatus?: string | null
}

export interface TrackingSnapshot {
  status: GpsStatus
  source: 'live' | 'demo' | 'none'
  position: MapPoint | null
  latitude?: number
  longitude?: number
  speedKmh?: number
  heading?: number
  nextStop: string | null
  pickupStop: string | null
  distanceToPickupKm: number | null
  etaMinutes: number | null
  arrivalClock: string | null
  lastUpdated: string | null
  routePoints: MapPoint[]
  stopPoints: Array<{ name: string; point: MapPoint }>
  connectionLabel: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function routePathFor(bus: DemoBus, index = 0): MapPoint[] {
  const drift = (index % 3) * 2
  return [
    { x: clamp(bus.x - 22 + drift, 7, 92), y: clamp(bus.y + 12, 8, 90) },
    { x: clamp(bus.x - 10, 7, 92), y: clamp(bus.y - 13 - drift, 8, 90) },
    { x: clamp(bus.x + 17, 7, 92), y: clamp(bus.y - 7, 8, 90) },
    { x: clamp(bus.x + 23 - drift, 7, 92), y: clamp(bus.y + 15, 8, 90) },
    { x: clamp(bus.x - 2, 7, 92), y: clamp(bus.y + 23 - drift, 8, 90) },
  ]
}

export function pointAlongPath(path: MapPoint[], progress: number): { point: MapPoint; heading: number; segment: number } {
  if (path.length < 2) return { point: path[0] ?? { x: 50, y: 50 }, heading: 0, segment: 0 }
  const scaled = ((progress % 1) + 1) % 1 * (path.length - 1)
  const segment = Math.min(path.length - 2, Math.floor(scaled))
  const fraction = scaled - segment
  const start = path[segment]
  const end = path[segment + 1]
  const point = { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction }
  const heading = (Math.atan2(end.x - start.x, -(end.y - start.y)) * 180 / Math.PI + 360) % 360
  return { point, heading, segment }
}

function pointDistanceKm(a: MapPoint, b: MapPoint): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy) * 0.038
}

function clockInMinutes(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function stopPointsFor(bus: DemoBus, path: MapPoint[]): Array<{ name: string; point: MapPoint }> {
  return bus.stops.map((name, index) => ({ name, point: path[Math.min(index, path.length - 1)] ?? { x: bus.x, y: bus.y } }))
}

export function demoSnapshot(bus: DemoBus, now: number, pickupStop: string | null): TrackingSnapshot {
  const index = Number(bus.number.replace(/\D/g, '')) || 1
  const routePoints = routePathFor(bus, index)
  const pathState = pointAlongPath(routePoints, now / 28_000 + index * 0.061)
  const stopPoints = stopPointsFor(bus, routePoints)
  const pickupIndex = pickupStop ? Math.max(0, bus.stops.indexOf(pickupStop)) : (pathState.segment + 1) % bus.stops.length
  const pickupPoint = stopPoints[pickupIndex]?.point ?? routePoints[routePoints.length - 1]
  const distanceToPickupKm = pointDistanceKm(pathState.point, pickupPoint)
  const etaMinutes = Math.max(1, Math.round(distanceToPickupKm / 0.34))
  const nowIso = new Date(now).toISOString()
  return {
    status: 'DEMO',
    source: 'demo',
    position: pathState.point,
    latitude: undefined,
    longitude: undefined,
    speedKmh: 18 + (index % 4) * 3,
    heading: Math.round(pathState.heading),
    nextStop: bus.stops[(pathState.segment + 1) % bus.stops.length] ?? null,
    pickupStop: pickupStop ?? bus.stops[pickupIndex] ?? null,
    distanceToPickupKm,
    etaMinutes,
    arrivalClock: clockInMinutes(etaMinutes),
    lastUpdated: nowIso,
    routePoints,
    stopPoints,
    connectionLabel: 'Predefined demo movement · not live GPS',
  }
}

function isValidCoordinate(latitude: unknown, longitude: unknown): latitude is number {
  return typeof latitude === 'number' && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 && typeof longitude === 'number' && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
}

export function parseLiveLocation(row: Record<string, unknown>): LiveBusLocation | null {
  const busId = typeof row.bus_id === 'string' ? row.bus_id : typeof row.id === 'string' ? row.id : null
  const latitude = typeof row.latitude === 'number' ? row.latitude : typeof row.latitude === 'string' && row.latitude.trim() ? Number(row.latitude) : Number.NaN
  const longitude = typeof row.longitude === 'number' ? row.longitude : typeof row.longitude === 'string' && row.longitude.trim() ? Number(row.longitude) : Number.NaN
  const lastUpdated = typeof row.last_updated === 'string' ? row.last_updated : null
  if (!busId || !isValidCoordinate(latitude, longitude) || !lastUpdated || Number.isNaN(Date.parse(lastUpdated))) return null
  return {
    busId,
    busNumber: typeof row.bus_number === 'string' ? row.bus_number : undefined,
    routeId: typeof row.route_id === 'string' ? row.route_id : undefined,
    latitude,
    longitude,
    speed: typeof row.speed === 'number' && Number.isFinite(row.speed) && row.speed >= 0 && row.speed <= 160 ? row.speed : null,
    heading: typeof row.heading === 'number' && Number.isFinite(row.heading) && row.heading >= 0 && row.heading <= 360 ? row.heading : null,
    nextStop: typeof row.next_stop === 'string' ? row.next_stop : null,
    lastUpdated,
    trackingStatus: typeof row.tracking_status === 'string' ? row.tracking_status : null,
  }
}

export function mapPointFromGps(latitude: number, longitude: number): MapPoint {
  // This is a bounded viewport projection for the current CSS map. A production map provider can replace it without changing tracking state.
  return { x: clamp(((longitude - 76.55) / 0.18) * 100, 5, 95), y: clamp(100 - ((latitude - 12.22) / 0.16) * 100, 5, 95) }
}

export function liveSnapshot(bus: DemoBus, location: LiveBusLocation, pickupStop: string | null): TrackingSnapshot {
  const ageSeconds = Math.max(0, (Date.now() - Date.parse(location.lastUpdated)) / 1000)
  const status: GpsStatus = ageSeconds <= 90 ? 'LIVE' : ageSeconds <= 1_800 ? 'STALE' : 'GPS UNAVAILABLE'
  const routePoints = routePathFor(bus, Number(bus.number.replace(/\D/g, '')) || 1)
  const position = status === 'GPS UNAVAILABLE' ? null : mapPointFromGps(location.latitude, location.longitude)
  const stopPoints = stopPointsFor(bus, routePoints)
  const pickupIndex = pickupStop ? Math.max(0, bus.stops.indexOf(pickupStop)) : 0
  const pickupPoint = stopPoints[pickupIndex]?.point ?? routePoints[0]
  const distanceToPickupKm = position && status !== 'GPS UNAVAILABLE' ? pointDistanceKm(position, pickupPoint) : null
  const speedKmh = typeof location.speed === 'number' && location.speed >= 0 && location.speed <= 160 ? location.speed : undefined
  const etaMinutes = distanceToPickupKm !== null && speedKmh && speedKmh > 3 ? Math.max(1, Math.round((distanceToPickupKm / speedKmh) * 60)) : null
  return {
    status,
    source: 'live',
    position,
    latitude: location.latitude,
    longitude: location.longitude,
    speedKmh,
    heading: typeof location.heading === 'number' ? location.heading : undefined,
    nextStop: location.nextStop ?? bus.stops[0] ?? null,
    pickupStop: pickupStop ?? bus.stops[pickupIndex] ?? null,
    distanceToPickupKm,
    etaMinutes,
    arrivalClock: etaMinutes === null ? null : clockInMinutes(etaMinutes),
    lastUpdated: location.lastUpdated,
    routePoints,
    stopPoints,
    connectionLabel: status === 'LIVE' ? 'Verified backend GPS' : status === 'STALE' ? 'Backend GPS is stale' : 'No usable backend GPS position',
  }
}

export async function fetchLiveLocations(busIds: string[]): Promise<{ locations: LiveBusLocation[]; error: string | null }> {
  if (!supabase || !busIds.length) return { locations: [], error: null }
  const { data, error } = await supabase.from('bus_locations').select('bus_id,bus_number,route_id,latitude,longitude,speed,heading,next_stop,last_updated,tracking_status').in('bus_id', busIds).limit(100)
  if (error) return { locations: [], error: error.message }
  const locations = (data as Record<string, unknown>[]).map(parseLiveLocation).filter((location): location is LiveBusLocation => Boolean(location))
  return { locations, error: null }
}

export function subscribeToLiveLocations(onLocation: (location: LiveBusLocation) => void, onError: (message: string) => void): () => void {
  const client = supabase
  if (!client) return () => undefined
  const channel = client.channel('way-bus-locations').on('postgres_changes', { event: '*', schema: 'public', table: 'bus_locations' }, (payload) => {
    const next = parseLiveLocation((payload.new ?? {}) as Record<string, unknown>)
    if (next) onLocation(next)
  }).subscribe((status) => {
    if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onError('Live GPS subscription is unavailable.')
  })
  return () => { void client.removeChannel(channel) }
}

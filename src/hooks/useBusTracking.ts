import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import { demoSnapshot, fetchLiveLocations, liveSnapshot, subscribeToLiveLocations, type LiveBusLocation, type TrackingConnection, type TrackingSnapshot } from '../services/tracking'
import type { DemoBus } from '../types'

export interface BusTrackingState {
  snapshot: TrackingSnapshot | null
  connection: TrackingConnection
  error: string | null
  lastRefresh: string | null
}

export function useBusTracking(bus: DemoBus | null, pickupStop: string | null, active: boolean): BusTrackingState {
  const [now, setNow] = useState(() => Date.now())
  const [locations, setLocations] = useState<Record<string, LiveBusLocation>>({})
  const [connection, setConnection] = useState<TrackingConnection>(isSupabaseConfigured ? 'loading' : 'idle')
  const [error, setError] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<string | null>(null)

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setNow(Date.now()), 900)
    return () => window.clearInterval(timer)
  }, [active])

  useEffect(() => {
    if (!active || !isSupabaseConfigured) return
    let disposed = false
    const refresh = async () => {
      setConnection((current) => current === 'connected' ? current : 'loading')
      const result = await fetchLiveLocations(bus ? [bus.id] : [])
      if (disposed) return
      if (result.error) {
        setConnection('error')
        setError(result.error)
        return
      }
      if (result.locations.length) {
        setLocations((current) => ({ ...current, ...Object.fromEntries(result.locations.map((location) => [location.busId, location])) }))
        setConnection('connected')
        setError(null)
      } else {
        setConnection('offline')
        setError('No usable GPS rows were returned by the configured backend.')
      }
      setLastRefresh(new Date().toISOString())
    }
    void refresh()
    const polling = window.setInterval(() => { void refresh() }, 15_000)
    const unsubscribe = subscribeToLiveLocations((location) => {
      if (disposed) return
      setLocations((current) => ({ ...current, [location.busId]: location }))
      setConnection('connected')
      setError(null)
      setLastRefresh(new Date().toISOString())
    }, (message) => {
      if (!disposed) {
        setConnection('error')
        setError(message)
      }
    })
    const onOffline = () => setConnection('offline')
    const onOnline = () => { setConnection('loading'); void refresh() }
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      disposed = true
      window.clearInterval(polling)
      unsubscribe()
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [active, bus])

  const snapshot = useMemo(() => {
    if (!bus) return null
    const live = locations[bus.id]
    if (live) return liveSnapshot(bus, live, pickupStop)
    if (isSupabaseConfigured) {
      const fallback = demoSnapshot(bus, now, pickupStop)
      return { ...fallback, status: 'GPS UNAVAILABLE' as const, source: 'none' as const, position: null, speedKmh: undefined, heading: undefined, nextStop: null, distanceToPickupKm: null, etaMinutes: null, arrivalClock: null, lastUpdated: null, connectionLabel: connection === 'loading' ? 'Connecting to backend GPS' : 'No usable backend GPS position' }
    }
    return demoSnapshot(bus, now, pickupStop)
  }, [bus, connection, locations, now, pickupStop])

  return { snapshot, connection, error, lastRefresh }
}

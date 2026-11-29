import { BusFront, Check, Crosshair, Info, LocateFixed, MapPin, Minus, Navigation, Plus, Route as RouteIcon, Satellite, StopCircle, WifiOff } from 'lucide-react'
import { demoBuses } from '../data/demoBuses'
import { routePathFor, type MapPoint, type TrackingConnection, type TrackingSnapshot } from '../services/tracking'
import type { DemoBus } from '../types'

const pointsString = (points: MapPoint[]) => points.map((point) => `${point.x},${point.y}`).join(' ')
const formatTime = (value: string | null) => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'
const statusClass = (status: TrackingSnapshot['status']) => status.toLowerCase().replace(/ /g, '-')

export function TrackingMap({ selectedBus, snapshot, onSelectBus, zoom, onZoom, onRecenter, userLocation, onRequestLocation, onSelectPickup }: { selectedBus: DemoBus | null; snapshot: TrackingSnapshot | null; onSelectBus: (bus: DemoBus) => void; zoom: number; onZoom: (delta: number) => void; onRecenter: () => void; userLocation: MapPoint | null; onRequestLocation: () => void; onSelectPickup: (stop: string) => void }) {
  const selectedRoute = snapshot?.routePoints ?? (selectedBus ? routePathFor(selectedBus) : [])
  return <div className="map-surface tracking-map" data-ignore-swipe>
    <div className="map-canvas" style={{ transform: `scale(${zoom})` }}>
      <div className="map-grid-lines" /><div className="map-water" /><span className="map-label label-palace">PALACE</span><span className="map-label label-station">RAILWAY STN.</span><span className="map-label label-hill">CHAMUNDI HILL</span><span className="map-label label-market">MARKET</span>
      <svg className="route-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {selectedRoute.length > 1 && <polyline points={pointsString(selectedRoute)} fill="none" stroke="#3d79c8" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />}
        {snapshot?.stopPoints.map((stop) => <circle key={stop.name} cx={stop.point.x} cy={stop.point.y} r="1.5" fill="#fff" stroke="#3d79c8" strokeWidth=".75" />)}
      </svg>
      {selectedBus && snapshot?.stopPoints.map((stop) => <button key={stop.name} className={`map-stop ${snapshot.pickupStop === stop.name ? 'pickup' : ''}`} style={{ left: `${stop.point.x}%`, top: `${stop.point.y}%` }} onClick={() => onSelectPickup(stop.name)} aria-label={`Select ${stop.name} as pickup stop`}><StopCircle size={11} /></button>)}
      {demoBuses.map((bus) => {
        const isSelected = selectedBus?.id === bus.id
        const position = isSelected ? snapshot?.position : { x: bus.x, y: bus.y }
        if (!position) return null
        return <button key={bus.id} className={`map-marker tracking-marker ${isSelected ? 'selected' : ''}`} style={{ left: `${position.x}%`, top: `${position.y}%`, backgroundColor: '#c9504c' }} onClick={() => onSelectBus(bus)} aria-label={`Track ${bus.name}`}><BusFront size={13} /></button>
      })}
      {userLocation && <div className="user-location-marker" style={{ left: `${userLocation.x}%`, top: `${userLocation.y}%` }} aria-label="Your location"><span /></div>}
      {selectedBus && snapshot?.position && <div className="focus-ring" style={{ left: `${snapshot.position.x}%`, top: `${snapshot.position.y}%` }} />}
    </div>
    <div className="map-controls tracking-controls"><button className="map-control" onClick={() => onZoom(0.12)} aria-label="Zoom in"><Plus size={16} /></button><button className="map-control" onClick={() => onZoom(-0.12)} aria-label="Zoom out"><Minus size={16} /></button><button className="map-control" onClick={onRecenter} aria-label="Recenter selected bus"><Crosshair size={16} /></button><button className="map-control" onClick={onRequestLocation} aria-label="Show my location"><LocateFixed size={16} /></button></div>
    <div className="map-legend"><span><i className="legend-bus" /> Bus</span><span><i className="legend-route" /> Route</span><span><i className="legend-stop" /> Stop</span><span><i className="legend-user" /> You</span></div>
    <div className="map-footer-note"><Satellite size={14} /> {snapshot?.status === 'LIVE' ? 'Verified GPS layer' : snapshot?.status === 'STALE' ? 'STALE — backend GPS is outdated' : snapshot?.status === 'GPS UNAVAILABLE' ? 'GPS UNAVAILABLE — no usable position' : 'DEMO — SIMULATED DATA · live GPS not connected'}</div>
  </div>
}

export function TrackingCard({ bus, snapshot, connection, error, pickupStop, onPickupChange }: { bus: DemoBus | null; snapshot: TrackingSnapshot | null; connection: TrackingConnection; error: string | null; pickupStop: string | null; onPickupChange: (stop: string) => void }) {
  if (!bus || !snapshot) return <aside className="bus-detail-card empty-detail"><div className="detail-icon"><BusFront size={24} /></div><p className="eyebrow">TRACK A BUS</p><h2>Select a red marker</h2><p>Search for a bus or tap a red marker to see GPS status, route stops, pickup ETA, and source information.</p><div className="demo-stamp"><span className="stamp-dot" /> DEMO FALLBACK READY</div></aside>
  const sourceClass = snapshot.status === 'DEMO' ? 'demo' : snapshot.status === 'LIVE' ? 'live' : snapshot.status === 'STALE' ? 'stale' : 'unavailable'
  return <aside className="bus-detail-card tracking-card"><div className="detail-top"><div className="tracking-status"><span className={`status-light ${statusClass(snapshot.status)}`} />{snapshot.status}</div><span className="connection-label">{connection === 'connected' ? 'backend connected' : connection === 'error' ? 'backend error' : snapshot.source === 'demo' ? 'fallback layer' : connection}</span></div><p className="eyebrow">LIVE TRACKING / {bus.number}</p><h2>{bus.name}</h2><p className="detail-route">{bus.route} · heading {snapshot.heading === undefined ? '—' : `${Math.round(snapshot.heading)}°`}</p><div className={`tracking-source ${sourceClass}`}><Info size={14} /><span>{snapshot.connectionLabel}</span></div><div className="tracking-metrics"><Metric label="Speed" value={snapshot.speedKmh === undefined ? '—' : `${snapshot.speedKmh} km/h`} /><Metric label="Next stop" value={snapshot.nextStop ?? 'Unavailable'} /><Metric label="GPS updated" value={formatTime(snapshot.lastUpdated)} /><Metric label="Position" value={snapshot.latitude === undefined ? 'Unavailable' : `${snapshot.latitude.toFixed(4)}, ${snapshot.longitude?.toFixed(4)}`} /></div><label className="pickup-control"><span><Navigation size={14} /> Pickup stop</span><select value={pickupStop ?? snapshot.pickupStop ?? ''} onChange={(event) => onPickupChange(event.target.value)}><option value="">Select a stop</option>{bus.stops.map((stop) => <option value={stop} key={stop}>{stop}</option>)}</select></label><div className="eta-panel"><div><span className="eyebrow">ESTIMATED ARRIVAL</span><strong>{snapshot.etaMinutes === null ? 'ETA unavailable' : `~${snapshot.etaMinutes} min`}</strong><small>{snapshot.arrivalClock ? `Expected around ${snapshot.arrivalClock}` : 'Reliable speed or route distance unavailable'}</small></div><div className="eta-distance"><MapPin size={15} /><span>{snapshot.distanceToPickupKm === null ? '—' : `${snapshot.distanceToPickupKm.toFixed(2)} km`}</span><small>bus → pickup</small></div></div>{error && <div className="tracking-error"><WifiOff size={14} />{error} {snapshot.status === 'DEMO' ? 'Demo fallback remains visible.' : 'No simulated position is shown.'}</div>}<div className="demo-stamp"><span className="stamp-dot" />{snapshot.status === 'DEMO' ? 'DEMO – SIMULATED DATA' : snapshot.status}</div></aside>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="tracking-metric"><span>{label}</span><strong>{value}</strong></div>
}

export function JourneyRoutePreview({ bus, origin, destination }: { bus: DemoBus; origin: string; destination: string }) {
  const path = routePathFor(bus, Number(bus.number.replace(/\D/g, '')) || 1)
  const stops = bus.stops.slice(0, 4)
  return <div className="journey-preview"><div className="journey-preview-heading"><div><p className="eyebrow">BLUE ROUTE / DEMO JOURNEY</p><h3>{origin} <span>→</span> {destination}</h3></div><RouteIcon size={18} /></div><div className="journey-canvas"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points={pointsString(path)} fill="none" stroke="#3d79c8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />{path.slice(0, stops.length).map((point, index) => <circle key={stops[index]} cx={point.x} cy={point.y} r="2.3" fill="#fff" stroke="#3d79c8" strokeWidth="1" />)}</svg><div className="journey-bus-marker"><BusFront size={14} /></div></div><div className="journey-stops">{stops.map((stop, index) => <span key={stop}><i className={index === 0 ? 'active' : ''} />{stop}</span>)}</div><div className="journey-summary"><span><Check size={14} /> {bus.number} · {bus.route}</span><span><Info size={14} /> Duration and transfer data are unavailable in demo mode</span></div></div>
}

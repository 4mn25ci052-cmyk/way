
## GPS tracking and journey-planning extension

The current repository has no GPS table, map provider, or backend endpoint to reuse. The extension therefore keeps a strict adapter boundary: `src/services/tracking.ts` validates rows from an optional `bus_locations` Supabase table, derives LIVE/STALE/GPS UNAVAILABLE from `last_updated`, and subscribes to realtime changes when the table is available. `src/hooks/useBusTracking.ts` manages polling, subscription cleanup, network status, and a deterministic fallback.

The fallback is clearly DEMO — SIMULATED DATA. It uses fixed route geometry derived from each isolated demo bus, interpolates a moving position rather than teleporting, and exposes route stops, pickup selection, approximate distance, approximate ETA, and expected clock time without claiming real operations. `TrackingPanels.tsx` provides the map layer, red bus markers, blue route line, stop markers, user-location marker, zoom/recenter/location controls, legend, tracking card, and journey preview. The existing route swap and tab architecture remain intact.


## Tracking and journey-planning extension

The tracking layer is implemented in `src/services/tracking.ts`, `src/hooks/useBusTracking.ts`, and `src/components/TrackingPanels.tsx`. If a Supabase project is configured and exposes a `bus_locations` table with `bus_id`, `latitude`, `longitude`, `speed`, `heading`, `next_stop`, `last_updated`, and optional route/status fields, WAY validates those rows, refreshes them, and listens for realtime changes. The UI distinguishes LIVE, STALE, GPS UNAVAILABLE, and DEMO sources. The adapter is intentionally fail-safe: a missing table, invalid coordinate, offline connection, or stale timestamp never becomes a false live claim.

Without usable backend GPS, the ten isolated demo buses move along fixed predefined paths and display `DEMO – SIMULATED DATA`. The fallback includes red bus markers, blue route geometry, stop markers, pickup-stop selection, approximate distance/ETA, zoom/recenter/location controls, and a map legend. Demo ETA and speed are illustrative only. Real traffic, operational schedules, transfers, walking distances, and real-world arrival predictions remain unavailable until verified backend route data is connected.

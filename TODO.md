
## Real-time tracking and journey planning extension

- [ ] Validate optional `bus_locations` rows with bus ID, coordinates, speed, heading, next stop, last-updated timestamp, and tracking status; never expose privileged backend keys.
- [ ] Use LIVE only for verified fresh backend GPS, STALE for outdated backend GPS, GPS UNAVAILABLE when no usable coordinate exists, and DEMO for deterministic simulated movement.
- [ ] Refresh backend GPS through realtime subscriptions when supported and efficient polling otherwise; clean up subscriptions/polling when inactive and handle offline/reconnection/error states.
- [ ] Render red bus markers, a blue selected route line, route stops, selected pickup stop, selected-bus focus ring, user location when permission is granted, zoom/recenter/location controls, and a map legend without flickering.
- [ ] Show tracking information for bus number/name, route, current GPS or demo source, speed when available, heading, next stop, pickup stop, bus-to-pickup distance, approximate ETA/clock time when reliable, GPS status, and last update.
- [ ] Allow manual pickup-stop selection and location-permission-based user location while retaining a usable manual flow when permission is denied.
- [ ] Extend journey results with blue route visualization and stop sequence while showing an honest unavailable state for real duration, traffic, transfers, or schedules when backend data is absent.
- [ ] Verify the tracking source, demo/live labels, build, typecheck, HTTP route manifest, and the existing navigation/theme/auth boundaries before delivery.

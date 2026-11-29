# WAY delivery checklist

## Foundation and honesty

- [ ] Build a React + TypeScript + Vite application with a maintainable component/data/hooks/lib structure.
- [ ] Preserve the existing initialized Webdev runtime and add no Firebase dependency.
- [ ] Keep fictional operational data isolated to exactly 10 Mysore demo buses and label every such surface `DEMO – SIMULATED DATA`.
- [ ] Do not invent real GPS, arrival times, passenger counts, operational status, drivers, student verification, crowd levels, service alerts, or concession approval; unavailable capabilities must show empty/unavailable states.
- [ ] Document installation, commands, architecture, configuration, demo data, and security notes without secrets.

## Passenger shell and responsive navigation

- [ ] Provide a premium WAY header with profile shortcut, search entry, notifications, theme control, and responsive desktop rail/mobile bottom navigation.
- [ ] Implement the main tab order Home, Search, Routes, Saved, Profile with click navigation and synchronized active indicators.
- [ ] Implement mobile horizontal swipe navigation: left advances and right goes back; avoid vertical scroll, inputs, horizontal controls, carousels, and map gestures; preserve tab state and respect reduced motion.
- [ ] Keep touch targets accessible and responsive across phone, tablet, desktop, and large screens.

## Home, map, and demo buses

- [ ] Make Home map-focused with a prominent map surface, GPS/location affordance, static demo markers, nearby stops, quick actions, recent searches, notifications, and saved-bus shortcut.
- [ ] Provide exactly 10 searchable/selectable fictional Mysore demo entries: City, Chamundi Hill, Zoo, Palace, Railway Station, Vijayanagar, Kuvempunagar, Hebbal, Hootagalli, and Bannimantap.
- [ ] Support marker selection and bus detail panel with name and explicit demo identification, without invented operations.
- [ ] Show a clear future-integration/availability state for GPS rather than claiming live tracking.

## Search and routes

- [ ] Search by bus number/name, route name, origin, destination, and bus stop with suggestions, clear action, results, loading/empty/error states, and selection.
- [ ] Provide From/Origin and To/Destination route fields with a prominent accessible Swap (⇅) control between them.
- [ ] Swap values instantly in both fields without reload, support keyboard/touch, validate required and identical values, and show only available verified/demo context.

## Auth, saved data, and profile

- [ ] Provide login, registration, and recovery UI with validation, loading, show/hide password, and honest Supabase configuration/session states.
- [ ] Use only browser-safe Supabase URL/anon-key environment values when configured; never expose service-role keys or claim authentication succeeded without a verified session.
- [ ] Let guests save/remove demo buses locally with a clear local-preference boundary; show empty state and selection navigation.
- [ ] Provide profile/account details, username placeholder state, language selector, theme selector, notification preferences, logout/session state, and saved-bus access.

## Advanced capability states

- [ ] Provide passenger entry points for notifications, nearby stops, and recent searches with useful empty/read/unread states.
- [ ] Provide protected-driver, student-pass, crowd-management, and admin entry points that explain backend verification/authorization is unavailable instead of fabricating records.
- [ ] Include a student pass UI direction for registration, institution, document upload, submission, status, validity, renewal, QR, and concession only as unavailable/verification-gated states.

## Personalization and quality

- [ ] Support English, Kannada, and Hindi translation structure for navigation and common UI labels.
- [ ] Support persistent light/dark themes with readable colors and responsive map adaptation.
- [ ] Add route manifest at `/manus-routes.json` and keep it synchronized with current app routes.
- [ ] Configure managed dev runtime and diagnostics; verify HTTP readiness, route manifest, dependency installation, and production build.
- [ ] Update README, fix actionable diagnostics, and push the verified implementation to the requested `main` branch.

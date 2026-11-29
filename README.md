# WAY — Mysore Public Transport

WAY is a map-first passenger experience for exploring Mysore public-transport contexts with a calm, civic wayfinding interface. This repository contains a responsive React + TypeScript + Vite frontend with light/dark themes, English/Kannada/Hindi UI structure, searchable demo buses, route swap, saved-bus preferences, and mobile swipe navigation.

## Feature set

The home screen keeps the map prominent and exposes ten isolated fictional Mysore demo buses. Search covers bus name, number, route context, stops, origins, and destinations. Routes supports a touch-friendly and keyboard-friendly Origin/Destination swap. Saved buses and recent searches use local browser storage for guest users. Profile includes appearance, language, notification, and authentication states. Mobile users can use the bottom navigation or swipe horizontally across Home, Search, Routes, Saved, and Profile.

Driver dashboard, student bus pass, crowd management, and admin operations are represented as protected capability states. They do not fabricate drivers, GPS, passenger counts, verification, concession approvals, operational status, service alerts, or real arrival times.

## Stack

- React 19 and TypeScript
- Vite 6
- `lucide-react` for icons
- Optional `@supabase/supabase-js` browser client boundary
- CSS custom properties for the responsive design system

## Install and run

```bash
pnpm install
pnpm dev
```

The dev server listens on port 3000. For a production check:

```bash
pnpm typecheck
pnpm build
```

## Optional Supabase configuration

Copy `.env.example` to `.env.local` and provide browser-safe values only:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

The app only uses the public URL and anon key. Never place a Supabase service-role key in a `VITE_*` variable or in frontend source. When values are absent, authentication deliberately shows an unavailable state and never pretends a session exists. There is no existing schema in the requested repository, so no database migration or RLS policy is invented here.

## Demo bus data

The dataset in `src/data/demoBuses.ts` contains exactly ten fictional entries: Mysore City, Chamundi Hill, Zoo, Palace, Railway Station, Vijayanagar, Kuvempunagar, Hebbal, Hootagalli, and Bannimantap. These records are static, searchable, selectable, and labeled `DEMO – SIMULATED DATA`. Their map coordinates are visual placeholders only; they are not live GPS.

## Architecture

`src/App.tsx` owns shell state and composes the screen slices. `src/data` contains translations and isolated demo data. `src/hooks/useSwipeTabs.ts` contains the mobile gesture behavior and guards against form, map, vertical-scroll, and control conflicts. `src/lib/storage.ts` owns best-effort local preference persistence. `src/lib/supabase.ts` is the optional browser-safe authentication boundary. `src/styles/global.css` contains the transit-editorial design system and responsive layout.

`public/manus-routes.json` declares the page routes used by the Webdev runtime. The current UI is a single-page shell with stateful top-level views; URL history is synchronized to the five main tab paths.

## Security notes

No Firebase dependency is used. The frontend does not contain service-role credentials, administrative credentials, or fabricated operational records. Any future Supabase database feature must add version-controlled migrations, ownership-based RLS, role-enforced protected routes, and secure storage policies before being enabled.

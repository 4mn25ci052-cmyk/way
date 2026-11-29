# WAY — implementation plan

## Scope

WAY is a mobile-first Mysore public-transport companion with a map-first home experience, searchable fictional demo bus data, route search, saved buses, profile/settings, accessible navigation, and honest empty states for capabilities that require verified backend data. The requested GitHub repository is empty, so this plan establishes a clean React/TypeScript/Vite foundation without claiming an existing Supabase schema or real-time transport feed.

## Approach

- Use React + TypeScript + Vite with a small, dependency-light component structure.
- Keep the exactly 10 fictional Mysore buses in an isolated typed dataset; expose only name, route context, and static coordinate-style positions, always labeled `DEMO – SIMULATED DATA`.
- Implement app state in a top-level shell: active tab, selected bus, search query, route origin/destination, saved bus IDs, theme, language, and auth-panel state.
- Use a CSS map canvas for this first verified slice. It is a visual map surface with static demo markers, not a GPS or live-map claim. The map component will be isolated so a verified mapping provider can be added later.
- Provide a Supabase-ready client boundary that only uses browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values when supplied. Auth UI reports an honest configuration/verification state rather than pretending a session exists.
- Implement bottom navigation and a reusable horizontal touch gesture hook. Gestures require a meaningful horizontal delta, ignore vertical scroll, form controls, content-editable elements, and map surfaces, and synchronize with click navigation.
- Use localStorage for guest saved-bus/theme/language preferences. The UI explicitly treats these as local demo preferences until authenticated persistence is configured.
- Include a compact translations structure for English, Kannada, and Hindi and use it for primary navigation, key headings, and common actions.

## Design

### Candidate styles

- **Transit editorial** (0.07): restrained civic wayfinding, high-contrast type, and route-line geometry.
- **Soft utility** (0.05): calm cream surfaces, rounded cards, and gentle green controls.
- **Night route board** (0.08): dark-station signage, luminous route lines, and dense information hierarchy.

Chosen style: **Transit editorial**.

### Design movement

Contemporary civic wayfinding inspired by premium transit signage: clear hierarchy, confident labels, route lines, and practical density without dashboard clutter.

### Core principles

1. **Map first, not map theater** — the map owns the home composition while clearly separating static demo markers from verified operations.
2. **Signal before decoration** — typography, labels, chips, and route lines carry meaning; motion is reserved for state changes.
3. **Useful on a small screen** — thumb-friendly controls, short cards, sticky mobile navigation, and horizontal tab swiping.
4. **Honest by default** — unsupported backend features show a clear empty or unavailable state instead of invented transport facts.

### Color philosophy

A signature leaf green conveys movement and public utility; warm paper surfaces make the interface feel human rather than institutional. Ink navy anchors legibility, amber marks caution, and red is reserved for errors. Dark mode inverts the paper/ink relationship while preserving green route signals.

### Layout paradigm

A split editorial shell: a narrow brand rail on desktop, a dominant route/map stage in the main column, and contextual cards that dock to the map edge. On mobile it collapses into a single scrollable stage with a persistent five-item bottom rail.

### Signature elements

- Green route-line strokes and circular stop markers.
- Small uppercase status labels with wide tracking.
- A compact “DEMO – SIMULATED DATA” stamp wherever fictional transport data appears.

### Interaction philosophy

Every action should reveal a clear state: selecting a marker opens the matching bus card, swapping routes exchanges values in place, saving toggles a visible state, and unsupported backend actions explain what is needed next.

### Animation

Use 160–220ms ease-out transitions for cards, tab changes, selection rings, and the swap button. Avoid page-wide parallax and continuous movement. Swipe navigation uses a short horizontal slide and respects reduced-motion preferences.

### Typography system

Use a system UI sans stack for dependable mobile rendering. Display headings are large and tight with occasional uppercase eyebrow labels; body copy stays at comfortable 14–16px; route identifiers use a monospace accent for scanability.

### Brand essence and voice

**WAY is a calm, honest way to understand city movement for everyday Mysore riders.** Personality: grounded, clear, quietly optimistic.

Brand voice examples: “Find your next way across Mysore.” “Demo routes are here to explore — live operations will appear only when verified.”

### Wordmark and logo

A custom text mark pairs the word WAY with a minimal two-stroke route chevron: one line arrives, one line departs. The wordmark is rendered in the app header with a green route-dot accent rather than a generic transport icon.

### Signature brand color

`#2F8F68`, an ownable leaf-green that remains legible on warm paper and deep ink surfaces.

## Project structure

- `src/App.tsx` — application shell, view state, gesture integration, and major screen composition.
- `src/components/` — reusable header, bottom navigation, map canvas, bus cards, route search, auth panel, and safe empty states.
- `src/data/` — isolated demo buses and translation dictionaries.
- `src/hooks/` — swipe navigation and persistent preference helpers.
- `src/lib/` — optional Supabase client boundary and storage helpers.
- `src/types/` — shared domain types.
- `src/styles/` — global responsive visual system.
- `public/manus-routes.json` — complete route manifest for the single-page app.

## Build and delivery

Use pnpm with a checked-in package-manager declaration, install reviewed dependencies, run TypeScript/Vite build checks, declare the Vite dev server through Webdev runtime management, verify HTTP responses including `/manus-routes.json`, then commit and push the finished work to `origin/main` after reconnecting the initialized workspace to `https://github.com/4mn25ci052-cmyk/way.git`.

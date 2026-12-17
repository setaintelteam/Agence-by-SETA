# Agence Fluidic Web Experience — Prototype 001

**Status:** Local interactive prototype (L3 target; not yet independently tested in a browser matrix).  
**Version:** 0.1.0  
**Dependencies:** No new runtime dependencies.

## Run locally

From the repository root, use Node.js 20 or later:

```sh
node scripts/serve-web.mjs
```

Then open http://127.0.0.1:4173 in a browser. Stop with Ctrl+C. Run checks with `npm run validate:web`.

## Included interactions

- Responsive navigation and workspace headings.
- Dark/light appearance toggle saved in local browser preferences.
- Command palette via the top-bar button or Ctrl+K / Command+K.
- Search/filter and keyboard selection of commands.
- Synthetic task creation modal.
- Activity chart period controls (7, 30, 90 days).
- Mobile navigation drawer.
- Reduced-motion stylesheet behavior and visible keyboard focus.

## Prototype boundaries

- All metrics, task rows and chart data are synthetic fixtures.
- New tasks exist only in the current page session; no backend request is made.
- No authentication, remote identity, API connection, live agent, task dispatch, durable synchronization or production service is connected.
- The local static server binds only to 127.0.0.1.
- This prototype does not implement PWA installation or native iOS/Android/desktop packages.

## Browser support

Designed for current evergreen browsers. Actual support and performance must be recorded against the cross-platform test matrix before compatibility claims or release.

# Roomie-adda Frontend

React 19 + Vite 8 web frontend for **Roomie-adda** — helping flatmates discover compatible shared spaces, inspect house norms, and calculate transparent monthly cost splits.

## Prerequisites

- Node.js 20+ and npm
- Running Roomie-adda FastAPI backend (default dev URL: `http://localhost:8000`)

## Environment Setup

Copy `.env.example` to `.env` and configure:

```env
VITE_API_BASE_URL=http://localhost:8000
```

In production builds, `VITE_API_BASE_URL` should point to your deployed API origin (or be omitted to use same-origin relative requests behind a reverse proxy).

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run lint` — Run ESLint across the repository
- `npm test` — Run unit and component tests with Vitest
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the built `dist/` bundle locally

## Architecture Notes

- **API client (`src/api/client.js`):** Centralized `fetch` wrapper with `AbortController` request timeouts, `ApiError` normalization, Bearer token auth, and global `401` session expiration handling. Demo/sample space fallbacks are restricted strictly to `import.meta.env.DEV` and stripped from production builds.
- **Error boundary (`src/components/ErrorBoundary.jsx`):** Catches unexpected render errors at the app root.
- **Routing (`src/utils/router.js`, `src/App.jsx`):** Lazy-loaded pages, deep-link preservation across sign-in, and a dedicated not-found view for unknown routes.

# AI Change Log

## 2026-12-12

- **Files created:** `.env.example`, `src/api/client.js`, `src/components/AuthProvider.jsx`, `src/components/ModeSwitchCard.jsx`, `src/components/Navbar.jsx`, `src/components/ProfilePhotoCard.jsx`, `src/components/SplitLedger.jsx`, `src/components/StatusBanner.jsx`, `src/hooks/authContext.js`, `src/hooks/useAuth.jsx`, `src/pages/AdminPage.jsx`, `src/pages/AuthPage.jsx`, `src/pages/LandingPage.jsx`, `src/pages/MySpacePage.jsx`, `src/pages/ProfilePage.jsx`, `src/utils/constants.js`, `src/utils/formatters.js`, `AI_LOG.md`
- **Files modified:** `agents.md`, `eslint.config.js`, `index.html`, `src/App.css`, `src/App.jsx`, `src/api.js`, `src/index.css`
- **Files deleted:** none
- **What changed:** Built the Roomie adda React frontend aligned with the live FastAPI OpenAPI schema (`http://localhost:8000/openapi.json`), including a centralized API client, Bearer auth flow, landing split-cost estimator, profile/mode/photo management, My Space occupancy and expense ledger, and admin moderation tools by UUID. Filled in project/stack/commands/API sections in `agents.md` and ignored non-app `skills`/`.agents`/`.aider-desk` folders in `eslint.config.js`.
- **Why it was changed:** To implement the frontend application specified in `agents.md` against the Roomie adda backend APIs.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` passed after the final edit. End-to-end browser UI flows (registration, login, photo upload, space CRUD, admin moderation, mobile layout, and `prefers-reduced-motion`) were not tested in a live browser session. Also note that `POST /user/login` with a non-existent probe email returned HTTP 500 from the backend, and the OpenAPI schema does not yet expose public space listing/search or admin user-list endpoints.

## 2026-12-13

- **Files created:** `.env.example`, `src/pages/RoomDetailPage.jsx`, `src/pages/VacantRoomsPage.jsx`, `src/utils/router.js`, `src/utils/sampleSpaces.js`
- **Files modified:** `index.html`, `src/App.css`, `src/App.jsx`, `src/api/client.js`, `src/components/Navbar.jsx`, `src/pages/AuthPage.jsx`, `src/pages/LandingPage.jsx`, `src/pages/MySpacePage.jsx`, `src/utils/constants.js`, `src/utils/formatters.js`
- **Files deleted:** none
- **What changed:** Created branch `phase-2` and built the post-login browsable Vacant Rooms flow (`VacantRoomsPage` with search, budget, diet, gender, vacancy, and sort filters) and clickable Room Detail page (`RoomDetailPage` with full `SplitLedger` cost breakdown, occupancy slots, capacity vs. current-occupancy cost preview toggle, house rules, and host card). Added hash routing (`src/utils/router.js`), updated branding to `Roomie-adda`, fixed `MySpacePage` to preserve override/resident fields on edit, hid `Admin tools` for non-admin/moderator users, and added a preview/localStorage fallback in `src/api/client.js` for `/spaces` endpoints not yet present in the live OpenAPI spec.
- **Why it was changed:** To implement the post-login vacant-rooms browse-and-detail flow requested for `phase-2` while keeping live backend auth (`/user/register`, `/user/login`, `/user/me`, `/health`) wired to `http://localhost:8000`.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` passed after all code edits, and `GET http://localhost:8000/health` (`{"status":"working","service":"scheduler"}`) and `GET http://localhost:8000/openapi.json` were verified live. Interactive browser UI flows (login/register against backend, browsing/filtering vacant rooms, clicking into room details, `MySpacePage` form submission, mobile layout, and `prefers-reduced-motion`) were not tested in a browser. The live backend currently exposes only `/health`, `/user/register`, `/user/login`, and `/user/me`, so `/spaces` listing/detail/CRUD use the preview/localStorage fallback until backend space endpoints are added.

### Update (2026-12-13 — Intro Landing Page)

- **Files created:** none
- **Files modified:** `src/App.css`, `src/App.jsx`, `src/components/Navbar.jsx`, `src/pages/LandingPage.jsx`
- **Files deleted:** none
- **What changed:** Redesigned `LandingPage` into an advertisement/intro showcase featuring a hero intro with **Get started**, **Log in**, and **Sign up** CTAs, an illustrative room-listing & monthly split preview card, a 3-column value-proposition grid, Looking vs. Hosting overview cards, and a bottom CTA banner. Updated logged-out `Navbar` links to show `Overview`, `Log in`, `Sign up`, and `Get started`, and confirmed the backend OpenAPI schema (`http://localhost:8000/openapi.json`) now exposes all 6 `/spaces` routes (`GET /spaces`, `POST /spaces`, `GET /spaces/me`, `PATCH /spaces/me`, `PATCH /spaces/me/status`, `GET /spaces/{space_id}`).
- **Why it was changed:** To make the starting landing page an engaging product intro with clear Get started / Login / Sign up entry points before finalizing color changes.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` passed after all edits, and `http://localhost:8000/openapi.json` was verified to match the frontend `/spaces` client contract. Live browser rendering of the updated landing page, mobile viewport, and end-to-end `/spaces` requests in the browser were not tested.

### Update (2026-12-13 — Option A Color Palette)

- **Files created:** none
- **Files modified:** `src/App.css`, `src/index.css`
- **Files deleted:** none
- **What changed:** Updated the theme tokens and hardcoded CSS border/background tints to Option A (Warm Linen `#faf8f5`, Warm Stone `#f2ede6`, Slate Ink `#182226`, Deep Petrol Teal `#0f5c63`, and Terracotta `#b84d20` for AA-compliant text contrast on light surfaces).
- **Why it was changed:** To give Roomie-adda a warmer residential feel paired with clear financial contrast, as selected for review.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` passed after the final edit. Visual color review in a live browser (`npm run dev`) was not tested by the agent and should be checked manually.


## 2026-12-14

- **Files created:** none
- **Files modified:** `src/index.css`, `src/App.css`
- **Files deleted:** none
- **What changed:** Switched the app color theme to Option 3 ("Urban Sunset / Warm Editorial") using Warm Sand (`#f9f6f1`), Soft Taupe (`#f1ebe2`), Warm Ink (`#1c1917`), Deep Plum-Berry (`#6b305a` / `#542346` hover / `#f5ebf2` soft tint), and Warm Sunset Terracotta (`#b84d20` / `#fdf0e8`), and updated matching hardcoded `rgba(...)` and hex tints in `src/App.css`.
- **Why it was changed:** To give Roomie-adda a warmer, Gen-Z-friendly editorial feel tailored to room-seeker psychology.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` both passed (exit code 0) after the final CSS edits. Live visual inspection in a browser (`npm run dev`), mobile viewport check, and `prefers-reduced-motion` check were not run by the agent and should be checked manually.


### Update (2026-12-14 — Remove API Status Pill & Minimal Landing Page)

- **Files created:** none
- **Files modified:** `src/App.jsx`, `src/App.css`, `src/components/Navbar.jsx`, `src/pages/LandingPage.jsx`
- **Files deleted:** none
- **What changed:** Removed the `API connected` / `API offline` / `Checking API` status pill from `Navbar` and its unused `backendStatus` state/health poll from `App.jsx`. Simplified `LandingPage` into an editorial hero with two primary actions (`Get started`, `Log in`), a streamlined sample flat preview card, and a card-less 3-column highlight strip (`minimal-pillars`) in `App.css`.
- **Why it was changed:** To remove the noisy API status indicator from the header and reduce clutter on the landing page for a cleaner, minimal first impression.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` both passed (exit code 0) after the final edit. Live browser visual layout, responsive mobile rendering, and `prefers-reduced-motion` were not tested in a browser by the agent.


### Update (2026-12-14 — 2D Animated Background Line-Art on Landing Page)

- **Files created:** none
- **Files modified:** `src/App.css`, `src/pages/LandingPage.jsx`
- **Files deleted:** none
- **What changed:** Added three subtle, non-interactive (`aria-hidden="true"`, `pointer-events: none`) 2D inline SVG line-art figures to the `LandingPage` background (`.landing-stage` / `.landing-figures`): a top-right arched window, pendant lamp, plant, and flatmate silhouette (`bg-figure-home`), a top-left house-key and sun-arc motif (`bg-figure-key`), and a bottom-left side table with two coffee mugs (`bg-figure-coffee`), animated with slow CSS keyframes (`float-slow`, `float-drift`) and simplified on narrow screens (`<= 900px`).
- **Why it was changed:** To bring warmth and visual personality to the minimal editorial landing page without cluttering the copy or adding external dependencies.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` both passed (exit code 0) after the final edit. Live browser visual inspection of the SVG positioning, animation smoothness, mobile viewport, and `prefers-reduced-motion` was not performed by the agent and should be checked visually in a browser (`npm run dev`).


### Update (2026-12-14 — Make Landing Page 2D Animated Figures Clearly Visible)

- **Files created:** none
- **Files modified:** `src/App.css`, `src/pages/LandingPage.jsx`
- **Files deleted:** none
- **What changed:** Repositioned `.bg-figure-home`, `.bg-figure-key`, and `.bg-figure-coffee` into open whitespace around the hero and showcase card (instead of behind the opaque card), added soft theme-tinted SVG fills (`figure-fill-surface`, `figure-fill-accent`, `figure-fill-amber`), raised opacity (`0.56–0.68` desktop, `0.4–0.42` mobile), and added subtle part-level CSS animations (`gentle-wave`, `leaf-sway`, `key-tilt`, `steam-rise`).
- **Why it was changed:** At `0.11–0.15` opacity with hairline strokes partly behind `.showcase-panel`, the 2D background figures were barely visible in the browser.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` both passed (exit code 0) after the final edit. Live browser visual inspection, mobile layout, and `prefers-reduced-motion` were not tested in a browser by the agent.


### Update (2026-12-14 — Minimalist Centered Landing & CTA Hierarchy)

- **Files created:** none
- **Files modified:** `src/App.css`, `src/components/Navbar.jsx`, `src/pages/LandingPage.jsx`
- **Files deleted:** none
- **What changed:** Removed the `Overview` button from the logged-out `Navbar` (leaving `Log in`, `Sign up`, and `Get started`). Removed the sample flat/expense-split preview card from `LandingPage` and redesigned the hero into a centered minimalist layout (`.hero-minimal`) framed by the 2D animated background figures, with psychology-driven copy, a dominant pill **Get started →** CTA (`.btn-cta-primary`) + quiet **Sign in** CTA (`.btn-cta-secondary`), micro-reassurance line, and the 3-column trust strip.
- **Why it was changed:** To remove redundant navigation and preview-card clutter while making Roomie-adda's value proposition and Get started / Sign in CTAs clearer, calmer, and more persuasive.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` both passed (exit code 0) after the final edit. Visual review in a live browser (`npm run dev`), mobile viewport layout, and `prefers-reduced-motion` were not tested in a browser by the agent.


## 2026-12-15

- **Files created:** `src/components/ErrorBoundary.jsx`, `src/components/ResidentListEditor.jsx`, `src/utils/spaceForm.js`, `src/test/setup.js`, `src/api/client.test.js`, `src/components/SplitLedger.test.jsx`, `src/pages/AuthPage.test.jsx`, `src/utils/formatters.test.js`, `src/utils/router.test.js`, `src/utils/spaceForm.test.js`
- **Files modified:** `.gitignore`, `README.md`, `agents.md`, `index.html`, `package-lock.json`, `package.json`, `vite.config.js`, `src/App.css`, `src/App.jsx`, `src/api/client.js`, `src/components/AuthProvider.jsx`, `src/components/ProfilePhotoCard.jsx`, `src/main.jsx`, `src/pages/AdminPage.jsx`, `src/pages/AuthPage.jsx`, `src/pages/MySpacePage.jsx`, `src/pages/ProfilePage.jsx`, `src/pages/RoomDetailPage.jsx`, `src/utils/constants.js`, `src/utils/router.js`, `AI_LOG.md`
- **Files deleted:** none
- **What changed:** Hardened the frontend for production: added `AbortController` request timeouts, non-localhost production API fallback, global `401` session-expiration handling, and `DEV`-only gating for `/spaces` demo fallbacks in `src/api/client.js`; wrapped the app in `ErrorBoundary`; added route-level `React.lazy` code splitting, post-login deep-link preservation, and a `not-found` view in `src/App.jsx` and `src/utils/router.js`; replaced the stubbed local-only room visit button with a clear coming-soon state in `src/pages/RoomDetailPage.jsx`; added client-side image validation in `ProfilePhotoCard.jsx`, UUID validation in `AdminPage.jsx`, and clipboard timer cleanup in `ProfilePage.jsx`; extracted `spaceForm.js` and `ResidentListEditor.jsx` from `MySpacePage.jsx`; fixed `.gitignore`, inline SVG favicon and meta description in `index.html`, `package.json` metadata/scripts, `README.md`, and dead CSS in `src/App.css`; and added Vitest + React Testing Library unit and component tests (6 files, 20 tests).
- **Why it was changed:** To address production-readiness gaps in reliability, error handling, security/session hygiene, routing, code maintainability, repository hygiene, and automated test coverage.
- **Anything unfinished or any known problem:** `npm run lint`, `npm test` (6 test files, 20 passed), and `npm run build` all passed (exit code `0`) after the final code/config edits. End-to-end tests in a live browser against a running FastAPI backend and CI workflow setup were not added/run; unused legacy `src/api.js` was left in place to avoid file deletion without explicit confirmation, and `ErrorBoundary.jsx` uses a class component because React requires `getDerivedStateFromError` on a class component.

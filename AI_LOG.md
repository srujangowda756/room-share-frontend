# AI Change Log

## 2026-12-12

- **Files created:** `.env.example`, `src/api/client.js`, `src/components/AuthProvider.jsx`, `src/components/ModeSwitchCard.jsx`, `src/components/Navbar.jsx`, `src/components/ProfilePhotoCard.jsx`, `src/components/SplitLedger.jsx`, `src/components/StatusBanner.jsx`, `src/hooks/authContext.js`, `src/hooks/useAuth.jsx`, `src/pages/AdminPage.jsx`, `src/pages/AuthPage.jsx`, `src/pages/LandingPage.jsx`, `src/pages/MySpacePage.jsx`, `src/pages/ProfilePage.jsx`, `src/utils/constants.js`, `src/utils/formatters.js`, `AI_LOG.md`
- **Files modified:** `agents.md`, `eslint.config.js`, `index.html`, `src/App.css`, `src/App.jsx`, `src/api.js`, `src/index.css`
- **Files deleted:** none
- **What changed:** Built the Roomie adda React frontend aligned with the live FastAPI OpenAPI schema (`http://localhost:8000/openapi.json`), including a centralized API client, Bearer auth flow, landing split-cost estimator, profile/mode/photo management, My Space occupancy and expense ledger, and admin moderation tools by UUID. Filled in project/stack/commands/API sections in `agents.md` and ignored non-app `skills`/`.agents`/`.aider-desk` folders in `eslint.config.js`.
- **Why it was changed:** To implement the frontend application specified in `agents.md` against the Roomie adda backend APIs.
- **Unfinished / known issues / test coverage:** `npm run lint` and `npm run build` passed after the final edit. End-to-end browser UI flows (registration, login, photo upload, space CRUD, admin moderation, mobile layout, and `prefers-reduced-motion`) were not tested in a live browser session. Also note that `POST /user/login` with a non-existent probe email returned HTTP 500 from the backend, and the OpenAPI schema does not yet expose public space listing/search or admin user-list endpoints.

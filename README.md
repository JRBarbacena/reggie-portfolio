# Reggie — Portfolio

A React/Vite developer portfolio with four public stories—Home, Tech, Travel,
and Life—and a private Supabase-backed content dashboard. The interface combines
bright-white glassmorphism and neumorphism with a restrained red identity accent.

## Product routes

| Route | Purpose |
|---|---|
| `/` | Home introduction and content lanes |
| `/tech` | Engineering, tools, certificates, and published Tech albums |
| `/travel` | International and Local travel journals |
| `/life` | Sport, coffee, rides, and published Life albums |
| `/admin` | Authenticated content dashboard |

Unknown paths render the React 404 view. `/offline.html` remains a physical PWA
fallback document. Legacy `.html` links redirect to the matching React route;
their superseded source documents are no longer part of the repository.

## Local development

```bash
npm ci
npm run dev:react
```

Open `http://127.0.0.1:5173`.

Build and preview the production application:

```bash
npm run build:react
npm run preview
```

The preview defaults to `http://127.0.0.1:4173`.

## Supabase configuration

Create `react-app/.env.local` without committing it:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Use the publishable key—not a service-role or secret key. Database, storage,
authentication, admin allow-list, and row-level security setup is documented in
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

## Portfolio assistant

The floating mascot is a local React/SVG component with keyboard-accessible
FAQ, temporary live-chat, and contact states. FAQ answers run locally without
AI credits. Human chat and contact submission run through Vercel server
functions, so Supabase secrets never reach the browser. Configure the
server-only Supabase variables in
[docs/CHATBOT_SETUP.md](docs/CHATBOT_SETUP.md) before enabling them in a
deployment. Until then, the widget remains usable and directs visitors to the
contact option instead of pretending that a live response is available.

## Verification

```bash
npm run verify
npm audit --audit-level=high
```

- `verify` runs lint, JavaScript type checks, unit tests, and the production build.
- Manual release review covers browser interaction, motion, responsive layout,
  accessibility, PWA/offline behavior, Admin, and album states.

## Deployment

Vercel builds with `npm run build:react` and serves `dist-react`. React Router
deep links are handled by the generated SPA rewrite in `vercel.json`; CSP allows
only the application, required Supabase HTTPS/WebSocket endpoints, and local
media sources.

Provider setup, environment variables, preview acceptance, production promotion,
and rollback are documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Editing rules

- Public content and composition live under `react-app/src`.
- Shared design tokens and component styles live under `react-app/src/styles`.
- Never commit Supabase secret/service-role keys or `.env.local`.
- Do not invent employment, client, metric, project, or credential content.



<!-- To run the system do this portfolio locally -->
<!-- run:  cd C:\Users\Andrew\Desktop\reggie-portfolio -->
<!-- npm run dev:react -->

## Restoration baseline

The site is based on `231cd54`, with the later Tech experience banners and
side-by-side album title/description retained. The daily and weekly Codex
automations and their dedicated setup have been removed. GitHub Actions and
Dependabot remain enabled; project-owned Playwright browser tests and Chromium
installation jobs have been removed. Browser review is manual when needed.

Restoring source does not roll back an existing hosted database or its migrations.
Verify hosted compatibility separately before using contact, chat, or admin writes.

Previously reviewed dependency security updates and GitHub workflow updates are
retained rather than restoring the historical vulnerable dependency set.

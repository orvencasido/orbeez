# Orbeez

Personal learning dashboard built with React, TypeScript, Vite and Supabase. See [the roadmap](docs/ROADMAP.md) for scope.

## Try the demo

Install Node.js and run `npm ci`, then `npm run dev`. Open http://localhost:5173. With no Supabase environment variables, development mode uses editable sample records in localStorage. Demo changes stay in this browser and never sync to accounts. Production builds require a backend.

## Local accounts

Start Docker Desktop and run `npm run db:start`. The first run downloads containers and applies migrations. The local configuration uses email authentication with automatic signup confirmation. Copy the local API URL and publishable key from `npx supabase status` into `.env.supabase.local` using the names in `.env.example`. Only use the public client key. Run `npm run dev:local` and open http://localhost:5174. Local recovery emails are available at http://127.0.0.1:54324. Use `npx supabase stop` to shut down the local stack.

## Course links and notes

In My courses, choose Add link or paste a full HTTP or HTTPS URL when creating a course. Use the domain link to open Udemy, YouTube or another provider in a new tab. Open course stays inside Orbeez. Use Edit course to change or remove the URL.

Choose Add notes or View notes on a card or course page. Save updates the course's single private text note. Deleting a course also deletes its note. Demo records stay in the browser.

## Hosted Supabase

For daily study emails follow [the reminder setup guide](docs/REMINDERS.md). Delivery is optional. Apply the reminder migration even if delivery stays off.

Before deploying the frontend, apply pending migrations in order. If course notes are already deployed, apply onboarding then daily reminders, skipping any already applied. Locally use `npx supabase migration up --local`.

Signup collects a display name. Login still uses email and password. New and existing accounts see the welcome steps until they finish once. Settings at /settings updates the greeting, learning focus, daily goal and default study log duration. The browser demo skips onboarding.

1. Enable email and password authentication in Supabase and configure confirmation email delivery. Set the site URL to your deployed HTTPS origin and allow the root and /reset callback URLs.
2. Build with `npm ci` and `npm run build` using the hosted project variables below. Publish `dist`. Rewrite non-file requests to /index.html so direct links and refreshes work.
3. Test /sign-up, /sign-in, /forgot-password and the recovery link to /reset. Open /courses while signed out to check the redirect. The local account server uses port 5174. Port 5173 is the development demo when unconfigured.

Apply the SQL files in supabase/migrations in order to a new project. Configure the site URL and allow the app's /reset redirect in Auth. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your deployment's build environment. For hosted development use .env.local. Configure your host to serve index.html for SPA routes. Never add a service role or AI provider key to Vite.

AI features are planned for phase 4. No AI key is needed or used in this release. Provider keys will belong in Supabase Edge Function secrets.

## Verification

- `npm run check` checks TypeScript.
- `npm test` runs the learning metrics and migration tests.
- `npm run test:browser` runs the demo workflow with Edge and the demo server on port 5173.
- `npm run test:local` creates a disposable local test account and course using Edge and the local app on port 5174. Run only against the local database.
- `npm run build` checks types and creates dist.

The first release supports course status changes, curriculum creation and removal, lesson completion, objectives and manual time entries. Course progress counts completed lessons. Mark course status separately. Dates use the browser's time zone.

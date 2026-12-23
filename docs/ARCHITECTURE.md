# Architecture

Supabase Auth manages email credentials, session persistence and password recovery. Public routes are /sign-in, /sign-up, /forgot-password and /reset. Protected routes return learners to their requested page after sign-in. Production requires a configured Supabase project.
React Router handles navigation. TanStack Query caches each user's workspace. A single data module owns Supabase queries and a separate browser demo. For larger libraries, switch to paginated queries and database aggregates. Keep provider credentials in Edge Function secrets. Validate generated content before saving and never run submitted code on the app server.

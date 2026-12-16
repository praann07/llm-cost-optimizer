# Progress notes (for resuming in any chat)

Last updated: 2026-12-16. The assignment document (`ASSIGNEMTNT INPUT/Web Dev Assignment 2026 Credex.md`) wins over every other document. Deadline: 2026-12-21 23:59 IST.

## Done and verified
- Six MVP features, cost engine, catalog, form, results, sharing, lead API: implemented, 98 tests, lint, type-check and production build pass.
- CI (`.github/workflows/ci.yml`) is green on `main` (Node 24 via `web/.nvmrc`).
- Supabase project `LLMOPT` (ref `dsaqjqrcsvqknnpjmsam`, eu-west-1): all three migrations applied, five tables with RLS, RPCs verified.
- Live intake verified on 2026-12-16: NVIDIA NIM `qwen/qwen4-35b-a3b` primary, Cohere `command-r-08-2024` fallback; 5-10 s per call.
- Live report sharing verified: `POST /api/reports` stores a row, `/r/<id>` returns 200. Test rows were deleted.
- History was rewritten once to remove a Copilot co-author trailer; only the candidate is a contributor. Never add co-author trailers.

## Not done: needs the candidate
1. Deployment (Vercel): needs the candidate's Vercel login, or import the repo in the Vercel dashboard with root directory `web`, and set the env vars below. Then put the live URL in README.
2. Resend: `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL` (resend.com). Lead emails stay unsent until then.
3. Three real customer interviews in `CUSTOMER_CONVERSATIONS.md` (notes must come from the candidate).
4. `BUILD_LOG.md` hours for each day, and `RETRO.md` self-ratings.
5. Demo video link and deployed screenshots.
6. Commits on five distinct days between 2026-12-16 and 2026-12-21 (only 12-16 so far; cannot be backdated).

## Deployment env vars (server-only)
`GOOGLE_AI_STUDIO_API_KEY` (value `COHERE_KEY|NVIDIA_KEY`, legacy name), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`, optional `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

## Local gotchas
- This machine's inherited environment has stale masked `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` values that override `web/.env.local`. Run local servers with `env -u SUPABASE_URL -u SUPABASE_SERVICE_ROLE_KEY npx next start -p 3000`. `npm --prefix web run check:env` ignores inherited values.
- Never read or print `web/.env.local`. Keys were pasted into chat once; rotate them after the interview.
- Check readiness with `npm --prefix web run check:submission`.

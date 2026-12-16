# ENV.template.md

Plain-English explanation of every environment variable, secret, credential, and configuration value this project needs. Real values NEVER go in the repo. Put them in Vercel env vars and a local `.env.local` (gitignored).

## LLM provider (intake only)

- **`LLM_PROVIDER`** — which provider to call for plain-English intake (`google`, `anthropic`, or `groq`). Default `google`.
- **`GOOGLE_AI_STUDIO_API_KEY`** — API key for Google AI Studio (Gemini). Free tier; no card required. Restrict to the intended model. Required for the free-tier path.
- **`ANTHROPIC_API_KEY`** — Anthropic Messages API key. Paid. Used when the user has a paid key. Never in the client bundle.
- **`GROQ_API_KEY`** — Groq API key. Optional fallback for open-weight models (Llama, Qwen).
- **`INTAKE_MODEL`** — model string for the intake call, e.g. `gemini-2.5-flash` or `claude-haiku-4-5-20251001`. Must match the provider above.

## Database (Supabase)

- **`NEXT_PUBLIC_SUPABASE_URL`** — Supabase project URL. Public (safe in client bundle).
- **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** — Supabase anon/public key. Public; respects Row-Level Security.
- **`SUPABASE_SERVICE_ROLE_KEY`** — Supabase service role key. SERVER-ONLY. Never in the client bundle. Used for server-side lead inserts and the daily counter only.

## Transactional email (Resend)

- **`RESEND_API_KEY`** — Resend API key. SERVER-ONLY.
- **`RESEND_FROM_EMAIL`** — From address for the report-link email, e.g. `Meterline <noreply@your-domain.com>`. Verified sender domain required.

## App config

- **`NEXT_PUBLIC_APP_URL`** — public base URL of the app (e.g. `https://llm-cost-optimizer.vercel.app`). Used for OG images and the public report link.
- **`NEXT_PUBLIC_ENABLE_AI_INTAKE`** — `1` to enable plain-English intake, `0` or unset for manual-form only. When disabled, intake falls back to the manual form.
- **`DAILY_SPEND_CAP_USD`** — hard daily cap for the LLM key, e.g. `5`. Enforced by the daily counter in Supabase.
- **`INTAKE_TIMEOUT_MS`** — server-side intake timeout, e.g. `10000`.
- **`INTAKE_RATE_LIMIT_PER_IP_PER_MIN`** — per-IP rate limit, e.g. `5`.
- **`INTAKE_MAX_INPUT_CHARS`** — max plain-English input length, e.g. `2000`.

## Not needed in the repo

- Any value above on the client bundle is a bug. Move it to server-only.
- `.env` and `.env.local` stay gitignored. `.env.example` contains placeholders only (this file, not an actual `.env.example`).

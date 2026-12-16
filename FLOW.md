# FLOW

Data flow through the system, end to end.

## Path A: plain-English intake (AI path, user-driven)

1. Visitor types workload in their own words (e.g. "support bot on GPT-4-class, 40k chats/month, long system prompt, nightly job tagging 200k tickets").
2. `POST /api/intake` with the text.
3. Server route applies the 10-second timeout and the per-IP rate limit.
4. LLM call goes to the configured provider (Google AI Studio or Anthropic, not both). Structured JSON output with `responseFormat` or explicit system instruction.
5. Response is validated against the intake zod schema (fields: provider, model, requests/mo, input tokens, output tokens, task type, quality tier, repeat-prefix %, batchable %).
6. On failure (timeout, network, invalid JSON): response is a 422 + a plain reason, and the UI falls back to the manual form. The tool must still work.
7. UI shows the review screen: each field, the value, and the `inferred: true|false` mark. User edits.
8. User saves workload lines to localStorage (form state) — also persisted to Supabase when the lead is captured.

## Path B: manual form (AI-off path, always works)

1. User fills in the multi-line workload form (provider, model, requests, tokens, task type, quality, prefix %, batchable %).
2. Same zod schema validates the input before the engine is called.

## Path C: cost calculation (deterministic, always)

1. `POST /api/optimize` receives validated workload lines.
2. For each line:
   - Current model lookup (per-token input/output from `data/prices.ts`, sourced in PRICING_SOURCES.md).
   - Downgrade: cheapest model in the same provider whose tier meets the quality requirement for the task type (lookup in `data/tiers.ts`, sourced in MODEL_TIERS.md).
   - Caching savings: share of input that is repeated prefix × cache-read price vs cache-write price.
   - Batch savings: share of requests that can wait × batch discount vs standard price.
   - Routing savings: share of easy requests on the small model + rest on current model.
   - Committed discount: flat 20% off list price — applied last, on the post-optimized spend.
3. Levers applied in strict order: downgrade → caching → batch → routing → committed. Documented in the UI; never applied out of order.
4. Engine returns per-line breakdown + totals + the specific lever attribution (for the chart).

## Path D: results + lead capture

1. Results page renders:
   - Big headline: current monthly spend, optimized monthly spend, annual savings.
   - Per-line breakdown: current model + cost → recommended change → savings + one-sentence reason.
   - Top-3 model comparison per line (price, quality tier, trade-off).
   - Lever contribution chart.
   - If >= $1,000/mo: Meterline CTA (call with Meterline).
   - If < $50/mo or already efficient: honest state + "tell me when prices drop" signup.
2. Email capture (required): email + optional company, role, monthly LLM spend band.
3. Lead inserted into Supabase `leads` table. Email client identity checked; optional company name stored but never shown in the public URL.
4. Resend transactional email with the link to the public report.
5. `/r/[id]` renders the public report (no PII) + dynamic OG image with the savings figure.
6. `/r/[id]` is the growth loop — shareable, indexed, rich preview.

## Path E: public URL

1. Report id (cuid/nanoid — not a UUID derived from PII).
2. Server fetches the report (no email, no company, no role) from `reports` table.
3. Renders the public page: headline savings, per-line breakdown, chart. No PII.
4. `metadata` + `opengraph-image` generated dynamically from the report (savings figure, model names, task mix).

## State management

- Client: localStorage only (workload draft, before email capture). No global store.
- Server: Supabase tables (leads, reports, daily counter). Stateless request handlers.
- Public URL: stateless, public-read.

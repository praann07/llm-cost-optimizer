# ARCHITECTURE

Project: LLM Cost Optimizer (Meterline fictional assignment, Round 1).

## Planned architecture (Day 1)

```mermaid
flowchart LR
  V[Visitor browser] -->|plain English / form| UI[Next.js 15 App Router]
  UI -->|POST /api/intake| INTAKE[Server route: intake]
  INTAKE -->|LLM call, 10s timeout| LLM[Anthropic/Gemini]
  LLM -->|structured JSON| INTAKE
  INTAKE -->|zod validate + review UI| UI
  UI -->|POST /api/optimize| ENG[cost engine - deterministic]
  ENG -->|per-line savings + lever order| UI
  UI -->|email capture| LEADS[Supabase leads table]
  LEADS -->|transactional email| RESEND[Resend]
  UI -->|shareable URL| URL[/r/[id] - public report + OG image]
  UI -->|localStorage| FORM[workload draft]
```

## Data flow (high level)

1. Visitor arrives → intake text box or manual form (multi-line workload).
2. Intake calls the server route `/api/intake`. LLM is called with a 10-second server-side timeout.
3. LLM output is validated with zod. Unknown/missing fields fall back to placeholders, marked "inferred".
4. User reviews extracted fields, edits them, saves to localStorage.
5. `/api/optimize` runs the deterministic engine: prices from PRICING_SOURCES.md, quality tiers from MODEL_TIERS.md, lever order (downgrade → caching → batch → routing → committed discount) documented and applied in that order.
6. Results page: headline numbers, per-line breakdown, top-3 comparison, lever chart, Meterline CTA (>= $1,000/mo) or honest under-$50/already-efficient state.
7. Email capture → Supabase `leads` table + Resend transactional email with the report link.
8. `/r/[id]` renders the public report (email and company name stripped) + dynamic OG image via `next/og`.

## Why this stack

- **Next.js 15 (App Router)** — one repo, SSR, server routes for the intake/leads/OG, portfolio-grade default.
- **TypeScript (strict)** — typed schemas end-to-end, including zod-validated LLM output.
- **Tailwind + shadcn/ui** — utility styling with a polished component default; not a site builder.
- **Vercel** — native Next.js, `next/og` OG image generation, edge runtime. Not GitHub Pages (static-only).
- **Supabase** — Postgres + table storage for leads/reports/daily counter; single dashboard, free tier, matches the brief's first-listed option.
- **Resend** — transactional email, free tier.
- **Vitest** — unit tests; runs in CI without network.

Alternatives rejected: Vite+React SPA (weaker SSR/OG story); static site + external backend (more moving parts); Supabase Edge Functions (harder to test locally); Neon (more setup for the same MVP); own Postgres (self-hosted infra for a 6-day build).

## Keeping LLM cost and latency bounded

- LLM is called ONLY on plain-English intake (not on form submit or results).
- Hard 10-second server-side timeout; fallback to manual form on failure.
- Per-IP rate limit on `/api/intake`.
- Hard input-length cap on the intake body.
- Daily spend cap on the LLM key ($5/day) enforced by a daily counter in Supabase + server-side abort when the cap is hit; CI and ops will document what happens when it is.
- The intake model is a small/cheap model (Anthropic Haiku-class or Gemini Flash).
- No retries on the client.

## What we'd change for 10,000 reports/day

- Move DB reads to edge/cache (Vercel Edge + KV/Redis) for the report cache.
- Async job queue for the transactional email + OG image generation (parallel with the response).
- Move the cost engine to a cached + precomputed path (lever math is cheap; bundle is not).
- Observability: p95 intake latency + daily spend as first-class metrics.
- Move leads storage to a queue + batched inserts.

## Security boundaries

- LLM key lives server-side only (never in the client bundle, never in the repo).
- Intake route is rate-limited + capped per IP and per day.
- Reports in the public URL contain models, volumes, savings — never email, company name, or any PII.
- Public repo → no secrets in any commit.

## Repo layout (planned)

```
llm-cost-optimizer/
  app/                 # Next.js App Router
    page.tsx           # intake/landing
    api/intake/route.ts
    api/optimize/route.ts
    api/leads/route.ts
    r/[id]/page.tsx    # public report
    opengraph-image.tsx
  lib/
    cost-engine.ts     # deterministic math
    intake/            # prompt + zod schema + validation
    db/                # supabase client + lead inserts
    types.ts
  data/
    prices.ts          # from PRICING_SOURCES.md
    tiers.ts           # from MODEL_TIERS.md
  tests/               # vitest
  .github/workflows/ci.yml
  README.md, docs, required root files
```

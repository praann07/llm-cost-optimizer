# ROADMAP

Prioritized development plan for the 6-day build. Each task is scoped and atomic. Only one task in progress at a time.

## Day 1 — Scaffold + cost engine (2026-12-16)

- [ ] Task 1: Initialize Next.js 15 + TS + Tailwind + shadcn/ui in `llm-cost-optimizer/`.
- [ ] Task 2: Set up Vitest + path alias + npm scripts (`lint`, `typecheck`, `test`).
- [ ] Task 3: Build the deterministic cost engine + `data/prices.ts` from the assignment sources.
- [ ] Task 4: Write cost-engine tests (>= 5): current-cost, downgrade, caching no-double-count, batch, routing, committed discount.
- [ ] Task 5: CI workflow (`.github/workflows/ci.yml`): lint + typecheck + tests on push to main.
- [ ] Task 6: README + ARCHITECTURE + remaining docs skeleton.

## Day 2 — Intake + manual form (2026-12-17)

- [ ] Task 7: Intake server route `/api/intake` with the 10s timeout + zod schema + rate limit.
- [ ] Task 8: Plain-English intake UI with review + edit screen and inferred-value marking.
- [ ] Task 9: Manual multi-line workload form (always works; supports 6+ providers).
- [ ] Task 10: localStorage draft persistence.

## Day 3 — Results + shareable URL (2026-12-18)

- [ ] Task 11: Results page (headline, per-line breakdown, top-3 comparison, lever chart).
- [ ] Task 12: Meterline CTA >= $1,000/mo; honest under-$50/already-efficient state.
- [ ] Task 13: `/r/[id]` public report page + OG image (next/og).

## Day 4 — Lead capture + abuse protection (2026-12-19)

- [ ] Task 14: Lead capture modal/form + Supabase `leads` table + Resend email with report link.
- [ ] Task 15: Abuse protection on lead form + intake endpoint: per-IP rate limit, input-length cap, $5/day spend cap.
- [ ] Task 16: transactional email + daily counter in Supabase + README docs for the LLM key.

## Day 5 — Docs + CI + polish (2026-12-20)

- [ ] Task 17: Docs refresh (README, ARCHITECTURE, BUILD_LOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS).
- [ ] Task 18: CI green on latest commit; Lighthouse run >= 85/90/90.

## Day 6 — Deploy + submission prep (2026-12-21)

- [ ] Task 19: Deploy to Vercel; verify in incognito.
- [ ] Task 20: Screenshots for README; final git log check (5+ distinct days); submission prep.

## Out of scope / not yet authorized

- The 3 customer conversations (you do them; not AI).
- The Google Form submission (you click submit).
- Live deployment requires your Vercel/GitHub credentials.

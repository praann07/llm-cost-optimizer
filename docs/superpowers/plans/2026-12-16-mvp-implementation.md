# LLM Cost Optimizer MVP Implementation Plan

> **For agentic workers:** Work inline on `main`, test each vertical slice before continuing, and commit only verified changes. Do not push or deploy without standing approval.

**Goal:** Build and verify the six required MVP features and the exact assignment submission artifacts.

**Architecture:** Implement the manual workload and deterministic engine first, then optional intake, results, sharing, and lead capture. Keep provider code behind one server adapter; keep private lead data separate from the public report projection.

**Tech Stack:** Next.js App Router, TypeScript strict, Tailwind, Zod, Vitest, ESLint, GitHub Actions, Vercel, Supabase, and Resend.

## Global constraints

- The assignment PDF in `ASSIGNEMTNT INPUT/` overrides all project notes.
- Never fabricate prices, benchmarks, conversations, hours, screenshots, tests, or deployment evidence.
- AI is only for optional plain-English intake; deterministic code owns all math and recommendations.
- Manual mode works with no credentials. Keep secrets server-only and enforce the hard $5/day cap in code.
- The user sees results before any email request; public JSON and metadata never contain email or company.
- Preserve all 13 required root Markdown files and `.github/workflows/ci.yml`; keep only one working-notes file, one spec, and this one plan.
- No real email or form submission by the automation. No GitHub push or Vercel deployment until explicitly approved.

## Ordered milestones

1. **Foundation:** Finish the `web/` scaffold; ensure strict TS, Tailwind, Vitest, ESLint, and `lint`, `typecheck`, `test`, `build` scripts pass. Create `.env.example` with empty assignments and `.env.local` ignored. Move working notes into the canonical context file. Commit the verified foundation on `main`.
2. **CI and preview:** Add `.github/workflows/ci.yml` for every push to `main` and pull requests; run the same checks locally. Prepare a manual-mode skeleton. Deploy only after approval and account access.
3. **Backend and env checks:** Add a reviewed Supabase SQL migration for reports, leads, atomic daily budget reservations, and per-IP limits. Keep public reports and private contacts separate; add an env checker that never prints values.
4. **Catalog and source evidence:** Verify current flagship/mid/small models and all used prices for OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and one hosted open-weight provider. Record official URLs, check dates, context-length bands, cache/batch facts or N/A, and a source for each task-tier placement. Add a check that flags price rows older than seven days.
5. **Cost engine (test first):** Validate workload/catalog input; implement baseline cost, quality-gated alternatives, top three options, downgrade, cache, batch, routing, and the separately labeled 20% committed-capacity scenario. Use incremental, mutually exclusive stages; prove baseline minus optimized cost reconciles without double-counting. Add at least twelve engine tests.
6. **Workload form:** Build accessible multi-line input for the six task types and three quality requirements. Validate it, persist only the draft locally across reloads, and handle storage failure without losing in-memory input.
7. **Plain-English intake:** Implement one server-only adapter, Zod output validation, 10-second timeout, 2,000-character limit, per-IP rate limit, atomic $5/day reserve, inferred/unknown provenance, review-before-calculate, and clear manual fallback. Add garbage, injection, malformed schema, timeout, and cap tests. Record only prompts and iterations actually run.
8. **Results:** Show baseline/optimized monthly spend, annual savings, per-line reasons, top-three options, assumptions, lever chart plus data table, honest under-$50 state and price-drop signup, and prominent Meterline CTA above $1,000/month. Verify the PDF sample workload.
9. **Share loop — implemented locally; live database verification pending:** Save only on explicit action; generate unguessable IDs; persist an allowlisted public report without contact fields; render `/r/[id]`, dynamic savings OG image, and Twitter/X metadata. Verified routes and metadata with a local mock report store; apply and verify the Supabase migrations when credentials/project access are available.
10. **Lead capture — implemented locally; live delivery pending:** After results, collect email and optional company/role/spend band with explicit consent, store privately, enforce per-IP limits, and use Resend for the report link. Surface delivery errors without losing the saved report. Mocked validation passes; real delivery is candidate-only after sender-domain verification.
11. **Hardening:** Run security and accessibility reviews, keyboard/mobile checks, production build, and Lighthouse on a reachable deployment. Fix issues without weakening abuse controls.
12. **Entrepreneurial docs:** Maintain GTM, unit economics, landing copy, and metrics alongside implementation. Label assumptions; replace them only with measured values or candidate interview findings.
13. **Customer conversations:** Provide outreach, a five-question script, and a blank notes template. Candidate completes three real interviews; structure only supplied raw notes and make one traceable product change.
14. **Submission docs:** Complete every required root file in the PDF's exact format and word limits. Candidate confirms hours, self-ratings, real events, screenshots, and demo URL.
15. **Final verification:** Check filenames and word counts, tests, build, current pricing, latest main CI, five distinct commit dates, mobile Lighthouse, and the deployed URL in incognito. Candidate records the demo and submits before the deadline.

## Cross-cutting implementation invariants

- Workload lines contain provider/model, safe nonnegative request/input/output counts, task type, quality requirement, repeated-prefix share, and batch-eligible share. Shares are within `[0, 1]`; unknown intake quantities stay unknown until reviewed.
- Cost code consumes a versioned typed catalog and performs no network, LLM, clock, or database access. Fixture prices belong in tests, not the live catalog.
- Only documented, quality-eligible models appear as recommendations. Every output number traces to a model price and every placement to evidence or an explicit judgment note.
- For cache/batch overlap, price each request/token segment once and combine paths only when both provider rules permit it. Routing is a request split, not an additional discount on the same traffic.
- Reserve the maximum possible intake cost before the provider call. If no safe upper bound can be determined, disable AI and retain the manual path.
- Hash trusted client IPs with a server-only key; never persist raw IPs or prompts. Make spend/rate reservations atomic and settlement idempotent.
- Report IDs use at least 192 bits of cryptographic randomness. Build the public object from an allowlist; never strip a few fields from a private record and expose the remainder.

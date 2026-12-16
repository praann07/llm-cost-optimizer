# LLM Cost Optimizer

This project is building a free web app that estimates LLM workload costs and compares defensible ways to reduce them. It is for engineers and founders who pay for LLM APIs and want an auditable estimate before they change models or routing.

**Status:** The local foundation, source-dated catalog, deterministic cost engine, accessible manual workload form, optional plain-English intake, per-line results view, report sharing, and consent-based lead form are implemented. Sharing and lead APIs have been exercised with local mocks; live Supabase persistence/migrations and Resend delivery remain unverified because credentials and a verified sender domain are unavailable. The intake also needs Cohere/NVIDIA NIM and Supabase credentials; without them, manual entry remains available. Automatic price alerts, live Meterline follow-up, GitHub CI confirmation, and deployment are not claimed.

**Live URL:** Not deployed. Deployment requires the candidate's standing approval and Vercel access.

## Quick start

Requires Node.js 22.22, 24.15, or newer and npm.

```bash
npm --prefix web ci
npm --prefix web run dev
```

Manual entry works without service credentials. AI intake additionally requires the server-only `GOOGLE_AI_STUDIO_API_KEY` (legacy name; value is `COHERE_KEY|NVIDIA_KEY`), `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` settings in ignored `web/.env.local`, using the root `.env.example` as the names-only template. The intake sends the description to NVIDIA NIM (or Cohere as a fallback) only when the visitor chooses Parse; the interface warns against including secrets, private prompts, or customer data. See [environment configuration](docs/agent-notes/PROJECT_CONTEXT.md#environment-variables); never put credentials in the client or commit them.

Run `npm --prefix web run check:env` to check required settings without printing their values, and `npm --prefix web run check:prices` to detect stale price rows. Apply the Supabase schema from [`supabase/migrations/20261216000000_initial_schema.sql`](supabase/migrations/20261216000000_initial_schema.sql), [`supabase/migrations/20261216010000_reports_public_ids.sql`](supabase/migrations/20261216010000_reports_public_ids.sql), and [`supabase/migrations/20261216020000_lead_intent.sql`](supabase/migrations/20261216020000_lead_intent.sql) in order when a project is available. Resend credentials and a verified sending domain are required for live email; the API does not claim delivery when Resend rejects a request.

## Screenshots and demo

These are genuine mobile-width captures of the local production build, taken on 2026-12-16 with the sample workload. They are not deployed screenshots; replace them with captures from the approved live URL before submission. No screenshot uses mocked UI or claims a live service integration.

![Local workload form with the sample values](docs/screenshots/workload-form-local.png)

![Local deterministic results for the sample workload](docs/screenshots/results-summary-local.png)

![Local savings-by-lever chart and data-table alternative](docs/screenshots/lever-breakdown-local.png)

**Demo video link:** [Candidate recording pending]

## Decisions

1. **Next.js App Router:** one deployable application can serve the interactive form, server-only integrations, public report pages, and Open Graph images.
2. **Strict TypeScript:** runtime validation and explicit domain types make model, workload, and report boundaries reviewable.
3. **Deterministic cost math:** only the plain-English intake may use an LLM; pricing, eligibility, and savings remain typed code with tests.
4. **Manual-first fallback:** a missing, failed, or disabled AI service must not prevent a visitor from entering a workload and calculating results.
5. **Explicit, separated storage:** public report data is allowlisted separately from private contact data; results appear before any email request.

## Project documents

The assignment deliverables stay at the repository root. The single working context is [`PROJECT_CONTEXT.md`](docs/agent-notes/PROJECT_CONTEXT.md); the approved design and one implementation plan are under [`docs/superpowers/`](docs/superpowers/).

## Verification

Run `npm --prefix web run lint`, `npm --prefix web run typecheck`, `npm --prefix web test`, `npm --prefix web run build`, `npm --prefix web run check:prices`, and `npm --prefix web run check:submission`. The submission check intentionally fails until the real interviews, candidate hours/ratings, and five-day commit history are complete. See [`TESTS.md`](TESTS.md) for the current test inventory.

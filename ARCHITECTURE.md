# Architecture

**Status:** Target architecture; the manual multi-line form, versioned local draft, sourced catalog, and pure cost engine are implemented. Plain-English parsing, results, sharing, and lead capture are still pending.

## System diagram

```mermaid
flowchart LR
  Visitor[Visitor browser] --> Manual[Manual multi-line form]
  Visitor --> IntakeText[Optional plain-English intake]
  IntakeText --> IntakeRoute[Server-only intake route]
  IntakeRoute --> Adapter[Single provider adapter]
  Adapter --> IntakeRoute
  IntakeRoute --> Review[Validated draft with inferred badges]
  Manual --> Review
  Review --> Engine[Pure deterministic cost engine]
  Catalog[Official dated price + tier catalog] --> Engine
  Engine --> Results[Results, lever chart + data table]
  Results -->|Explicit save/share| ReportRoute[Server report route]
  ReportRoute --> Reports[(Supabase public-safe reports)]
  Results -->|Optional consent after results| LeadRoute[Server lead route]
  LeadRoute --> Leads[(Supabase private leads)]
  LeadRoute --> Resend[Resend transactional email]
  Reports --> PublicReport[/r/[id] public page + dynamic OG]
  Draft[Versioned localStorage draft] <--> Manual
```

## Data flow

1. A visitor creates one or more workload lines manually; the current form keeps its draft in versioned browser storage. The optional intake route is not implemented yet.
2. The single server-only provider adapter receives bounded input with a 10-second timeout. Its response is parsed against a runtime schema; inferred and unknown values are identified.
3. The visitor reviews and edits the draft. No cost is calculated until the visitor confirms complete, valid inputs.
4. A pure engine reads the selected workload and versioned, officially sourced catalog. It calculates baseline and eligible alternatives, then applies non-overlapping downgrade, cache, batch, and routing scenarios in a documented order.
5. The results page presents headline spend/savings, per-line reasons, three eligible model choices, assumptions, and an accessible chart with a data-table alternative.
6. Only after results are visible may the visitor explicitly save/share a report or submit optional contact information. The public report projection excludes email and company data.

## Stack and boundaries

| Area | Choice | Responsibility |
| --- | --- | --- |
| Web | Next.js App Router, React, TypeScript strict | Form, results, server routes, share pages, and metadata |
| Styling | Tailwind CSS | Responsive, accessible presentation |
| Validation | Zod | User input and untrusted intake output at runtime boundaries |
| Cost logic | Pure TypeScript | Deterministic calculations only; no LLM, clock, or network dependency |
| Tests | Vitest | Unit and integration tests with external services mocked |
| Persistence | Supabase Postgres | Public report projection, private leads, and atomic daily-cap/rate-limit state |
| Email | Resend | Report link after explicit user consent |
| Hosting / CI | Vercel / GitHub Actions | Hosting and lint/typecheck/test verification |

## Cost and abuse controls

- The only LLM use is optional plain-English intake. Missing credentials, malformed output, timeouts, rate limits, or the daily cap leave manual entry available.
- The server enforces a hard $5/day maximum, a 10-second timeout, an input-size limit, and per-IP rate limiting; none is controlled by a public client variable.
- Model prices, context-length tiers, cache behavior, batch behavior, and quality placements are recorded with official sources and check dates.
- Savings are reconciled from sequential, non-overlapping stages. The hypothetical Meterline 20% committed-capacity scenario is labeled separately.

## Scale path

The first release targets a small take-home workload. Before 10,000 reports/day, move spend reservations and rate limits to a strongly consistent shared service, queue email, add retention controls and operational alerts, then load-test the report path. Scaling must preserve the engine's deterministic semantics and privacy boundary.

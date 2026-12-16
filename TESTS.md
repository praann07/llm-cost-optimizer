# Automated Tests

The current suite covers workload validation, secret-safe environment checks,
catalog structure, official price-source metadata, provider-tier coverage,
price freshness, deterministic cost-engine invariants and savings aggregation,
workload-draft validation/version migration, strict intake output validation,
the mocked Cohere/NVIDIA NIM adapter, atomic rate-limit/daily-cap handling,
AI-to-manual fallback, connected results rendering, share request validation,
public-report allowlisting, mocked report storage, and shared-report route
rendering, consent-based lead validation and persistence, per-IP lead limits,
mocked Resend outcomes, and submission-document/history validation.

## Coverage status before submission

The local suite has 90 tests across 22 files, including 18 deterministic
cost-engine tests and a no-double-count invariant. Intake tests cover malformed
and oversized input, instruction/data separation, invalid provider output,
timeouts, rate limits, daily-cap denial, and the AI-disabled manual fallback.
Lead-consent, private-field storage, public-report allowlisting, and email
acceptance/error states are tested with mocked services. A passing local suite
does not verify a live provider, Supabase project, Resend delivery, GitHub
Actions run, or deployed environment.

## Run

```bash
npm --prefix web test
npm --prefix web run check:prices
npm --prefix web run check:submission
```

## Test inventory

| File | Coverage | Status |
| --- | --- | --- |
| [`web/src/lib/domain/workload.test.ts`](web/src/lib/domain/workload.test.ts) | Valid workload acceptance, negative counts, bounded shares, and empty workloads | Passing locally |
| [`web/scripts/check-env.test.mjs`](web/scripts/check-env.test.mjs) | Required/optional variables, format checks, no value disclosure, and ignoring inherited credentials | Passing locally |
| [`web/src/lib/catalog/catalog.test.ts`](web/src/lib/catalog/catalog.test.ts) | Six providers, official dated price sources, model-tier coverage, and paused Fireworks batch handling | Passing locally |
| [`web/scripts/check-pricing-freshness.test.mjs`](web/scripts/check-pricing-freshness.test.mjs) | Seven-day boundary, stale rows, future dates, and invalid dates | Passing locally |
| [`web/scripts/check-submission.test.mjs`](web/scripts/check-submission.test.mjs) | Required-file failure, word counts, and distinct commit dates inside the assignment window | Passing locally |
| [`web/src/lib/domain/cost-engine.test.ts`](web/src/lib/domain/cost-engine.test.ts) | Baseline pricing, quality gating, length tiers, cache-write assumptions, batch segmentation, routing, capacity scenario, and reconciliation | Passing locally |
| [`web/src/lib/domain/workload-draft.test.ts`](web/src/lib/domain/workload-draft.test.ts) | Versioned local draft decoding, safe numeric conversion, percentages, and invalid input feedback | Passing locally |
| [`web/src/lib/domain/intake.test.ts`](web/src/lib/domain/intake.test.ts) | Strict response shape, catalog IDs, unknown values, and inferred-field consistency | Passing locally |
| [`web/src/lib/server/google-gemini.test.ts`](web/src/lib/server/google-gemini.test.ts) | Instruction/data separation, metered usage extraction, and timeout mapping with mocked fetch | Passing locally |
| [`web/src/lib/server/intake-handler.test.ts`](web/src/lib/server/intake-handler.test.ts) | Input caps, AI-off path, atomic rate/cap denial, settlement, invalid output, and fail-closed behavior | Passing locally |
| [`web/src/components/workload-form.test.tsx`](web/src/components/workload-form.test.tsx) | Storage failure, inferred badges, review-before-validation, manual fallback, and calculation-to-results flow | Passing locally |
| [`web/src/components/results-panel.test.tsx`](web/src/components/results-panel.test.tsx) | Under-$50 disclosure, inactive signup, accessible chart/table, top-three options, and over-$1,000 CTA state | Passing locally |
| [`web/src/lib/domain/public-report.test.ts`](web/src/lib/domain/public-report.test.ts) | Strict public-report schema and exclusion of private/unrecognized fields | Passing locally |
| [`web/src/lib/server/report-handler.test.ts`](web/src/lib/server/report-handler.test.ts) | Share request validation, server-side calculation, rate-limit handling, ID format, and stored public projection | Passing locally |
| [`web/src/lib/server/report-store.test.ts`](web/src/lib/server/report-store.test.ts) | Mocked Supabase insert/read behavior and safe failure handling | Passing locally |
| [`web/src/lib/server/api-request.test.ts`](web/src/lib/server/api-request.test.ts) | Bounded request parsing and trusted/development client-IP handling | Passing locally |
| [`web/src/components/share-report-button.test.tsx`](web/src/components/share-report-button.test.tsx) | Explicit share action, success link, and failure feedback | Passing locally |
| [`web/src/app/r/[id]/shared-report-routes.test.tsx`](web/src/app/r/[id]/shared-report-routes.test.tsx) | Public report page and metadata route behavior | Passing locally |
| [`web/src/lib/domain/lead.test.ts`](web/src/lib/domain/lead.test.ts) | Consent requirement, strict input shape, optional fields, and email normalization | Passing locally |
| [`web/src/lib/server/lead-handler.test.ts`](web/src/lib/server/lead-handler.test.ts) | Atomic IP limit, report lookup, private lead storage, and explicit email outcomes | Passing locally |
| [`web/src/lib/server/resend.test.ts`](web/src/lib/server/resend.test.ts) | Mocked Resend request and provider-rejection handling | Passing locally |
| [`web/src/components/lead-capture-form.test.tsx`](web/src/components/lead-capture-form.test.tsx) | Explicit consent submission, accepted email state, and storage-error feedback | Passing locally |

Manual browser check on 2026-12-16: entered the PDF's sample workload sentence,
validated a complete line, added an incomplete second line to confirm readable
validation feedback, then reloaded and confirmed the note and numeric fields
were restored from local storage.

Manual local browser check on 2026-12-16: created a share link against a local
in-memory Supabase-compatible stub, opened the public report and JSON endpoint,
and verified the dynamic PNG OG image plus rendered Open Graph/Twitter metadata.
This does not verify a real Supabase project or deployed environment.

Manual local browser check on 2026-12-16: with a local Supabase-compatible
stub, validated a workload and created a share link, then inspected the lead
form at a 390px viewport. The consent and optional fields had accessible names,
the share link wrapped without horizontal page overflow, and the browser
reported no console errors or warnings. The lead form was not submitted, so no
email was sent.

Final M9 verification on 2026-12-16: 75 tests passed across 17 files; lint,
type-check, production build, and `git diff --check` passed.

M10 local verification on 2026-12-16: 87 tests passed across 21 files; lint,
type-check, and `git diff --check` passed. Tests mock Supabase and Resend;
they do not verify a real email delivery or live database.

M11 local hardening checks on 2026-12-16: `npm audit` reported zero
vulnerabilities; the CSS contrast scan found zero WCAG AA failures; the
390px browser check confirmed no horizontal document overflow after a
responsive fix. Deployed Lighthouse scores remain unverified.

M15 local checks on 2026-12-16: all 90 tests passed across 22 files; lint and
type-check passed; all 21 catalog price rows passed the seven-day freshness
check. `check:submission` found no missing required documents, word-limit
failures, or screenshot-link failures, but correctly remains blocked by real
interviews, candidate self-ratings/hours, unfinished six-day entries, and the
five-distinct-commit-day requirement. Live CI and deployment remain unverified.

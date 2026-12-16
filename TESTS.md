# Automated Tests

The current suite covers workload validation, secret-safe environment checks,
catalog structure, official price-source metadata, provider-tier coverage,
price freshness, 18 deterministic cost-engine cases, four workload-draft
validation/persistence-format cases, and one component test for storage-write
failure. Intake, daily-cap, PII-projection, and report-flow tests are still
pending.

## Required coverage before submission

- At least 12 deterministic cost-engine tests, including a no-double-count
  invariant.
- Intake tests for garbage input, prompt injection, invalid schema output,
  timeout, and daily-cap behavior.
- Privacy projection and report-flow tests.

## Run

```bash
npm --prefix web test
npm --prefix web run check:prices
```

## Test inventory

| File | Coverage | Status |
| --- | --- | --- |
| [`web/src/lib/domain/workload.test.ts`](web/src/lib/domain/workload.test.ts) | Valid workload acceptance, negative counts, bounded shares, and empty workloads | Passing locally |
| [`web/scripts/check-env.test.mjs`](web/scripts/check-env.test.mjs) | Required/optional variables, format checks, no value disclosure, and ignoring inherited credentials | Passing locally |
| [`web/src/lib/catalog/catalog.test.ts`](web/src/lib/catalog/catalog.test.ts) | Six providers, official dated price sources, model-tier coverage, and paused Fireworks batch handling | Passing locally |
| [`web/scripts/check-pricing-freshness.test.mjs`](web/scripts/check-pricing-freshness.test.mjs) | Seven-day boundary, stale rows, future dates, and invalid dates | Passing locally |
| [`web/src/lib/domain/cost-engine.test.ts`](web/src/lib/domain/cost-engine.test.ts) | Baseline pricing, quality gating, length tiers, cache-write assumptions, batch segmentation, routing, capacity scenario, and reconciliation | Passing locally |
| [`web/src/lib/domain/workload-draft.test.ts`](web/src/lib/domain/workload-draft.test.ts) | Versioned local draft decoding, safe numeric conversion, percentages, and invalid input feedback | Passing locally |
| [`web/src/components/workload-form.test.tsx`](web/src/components/workload-form.test.tsx) | Retains edited fields in memory when local storage writes fail | Passing locally |

Manual browser check on 2026-12-16: entered the PDF's sample workload sentence,
validated a complete line, added an incomplete second line to confirm readable
validation feedback, then reloaded and confirmed the note and numeric fields
were restored from local storage.

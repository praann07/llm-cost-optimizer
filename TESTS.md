# Automated Tests

The current suite covers workload validation, secret-safe environment checks,
catalog structure, official price-source metadata, provider-tier coverage, and
price freshness. The cost engine and intake tests are still pending; no
engine, cap, PII-projection, or intake behavior is claimed as tested yet.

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

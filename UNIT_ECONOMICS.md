# Unit Economics

**Status:** Scenario model only: no revenue, conversion, infrastructure bill, or customer outcome is observed. Commercial inputs are assumptions; engine outputs are not customer invoices.

## Calculator economics and engine example

The calculator is planned as a free lead-generation tool; it has no user price or subscription revenue. Manual entry and deterministic calculation make no model calls. Optional intake reserves at most $0.02 per request against the enforced $5 UTC-day cap. At the full reservation, that cap permits at most 250 reservations in a day (`$5 ÷ $0.02`); this is a limit, not expected usage or a cost forecast.

For a reproducible engine example, use the app's initial line: 1,000 requests/month, 1,200 input tokens and 300 output tokens/request, chat, “good enough,” OpenAI GPT-6.3 Astra, and zero cache or batch share. The catalog row checked 2026-12-16 prices the selected prompt-length tier at $8 input and $40 output per million tokens. Baseline is `(1,000 × 1,200 × $8 + 1,000 × 300 × $40) ÷ 1,000,000 = $21.60/month`. The deterministic engine selects DeepSeek V4.1 Flash 1214 hosted by Fireworks at $0.36/month. Its mid-tier placement is a catalog judgment, not independent task-benchmark evidence or a quality-equivalence guarantee. Modeled savings are $21.24/month, or $254.88 annualized if usage is unchanged: a 98.3% modeled reduction. This is one catalog-driven scenario, not measured customer savings or a guarantee. Source data is in [`catalog.json`](web/src/lib/catalog/catalog.json); calculation and assumptions are in [`cost-engine.ts`](web/src/lib/domain/cost-engine.ts).

## Engine assumptions

Savings stages: downgrade by one tier (never below the quality floor), caching, batch, then routing. Each lever is measured against the prior stage; the stages must reconcile to total savings. Catalog price tiers follow input length, and provider cache/batch rules apply only when listed and supported. Cache assumes one cheapest-TTL write per qualifying non-batch stream, then hits on later repeated-prefix tokens; expiry and misses are not modeled. Batch and cached requests are disjoint. Routing assumes 20% of non-batched classification/extraction or summarization traffic moves to an available small tier only when “cheapest that works” permits it. The flat 20% Meterline committed-capacity scenario is separate, calculated on optimized cost, excluded from ordinary savings, and is not a provider quote. These assumptions appear with results.

## Downstream Meterline scenario

The calculator itself has no assumed revenue. To illustrate possible downstream economics only, assume a Meterline customer contract of $24,000 annual recurring revenue (ARR) and 70% gross margin. That implies `$24,000 × 70% = $16,800` annual gross profit. Assume a $5,000 first-year acquisition-cost ceiling; this is a planning limit, not a Meterline quote or measured CAC.

Use an assumed fully loaded labor value of $50/hour. Community publishing and support: 10 hours = $500, with an assumed 100 completed reports, or $5/report. A technical newsletter/podcast contribution: 8 hours = $400, with 40 reports, or $10/report. A Meterline-only gateway invitation: 5 hours = $250, with 25 reports, or $10/report. These yields and labor inputs are untested planning assumptions; no outreach or gateway campaign has run.

Assume 2% of completed reports become qualified calls and 20% of calls become customers: `2% × 20% = 0.4%`, or 1 customer per 250 reports. Before sales/support labor, report-sourced acquisition cost is `$5 × 250 = $1,250` at $5/report or `$10 × 250 = $2,500` at $10/report. These are not full CAC figures.

At $24,000 ARR, 42 customers equal `$1,008,000 ARR`. The assumed 0.4% conversion needs 10,500 reports over 18 months (about 584/month): a stretch scenario, not a forecast. Reassess after 500 valid reports; below 1% completion-to-call, revise the offer before scaling.

## Exclusions

Hosting, database, transactional email, support, and payment costs are not included because no live invoices or currently verified service prices are available. Resend pricing and domain readiness must be verified before sending; until a domain is verified, test only to the account owner's address. Do not treat the $5 intake budget as total operating cost.

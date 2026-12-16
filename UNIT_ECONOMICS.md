# Unit Economics

**Status:** Scenario model only. Every number below is an explicit assumption, not Meterline data or an observed conversion.

## Assumptions

Assume a converted Meterline customer signs a $24,000 annual committed-capacity contract and produces 70% gross margin. Annual gross profit is therefore `$24,000 × 70% = $16,800`. To leave room for sales and support, assume a maximum first-year acquisition cost of $5,000; this is a planning ceiling, not a quoted Meterline CAC.

The GTM plan uses three channels and assigns an assumed fully loaded labor value of $50/hour. Community publishing and support: 10 hours ($500), expected to produce 100 completed reports, or $5/report. A technical newsletter/podcast contribution: 8 hours ($400), expected to produce 40 reports, or $10/report. A Meterline-only gateway invitation: 5 hours ($250), expected to produce 25 reports, or $10/report. These yields and costs must be replaced with actual time and funnel data; no paid media is assumed.

## Funnel and break-even

Assume 2% of completed reports lead to a qualified call and 20% of those calls become customers. The implied report-to-customer conversion is `2% × 20% = 0.4%`, or one customer per 250 completed reports. At the channel cost assumptions above, report-sourced acquisition cost is `$5 × 250 = $1,250` for communities and `$10 × 250 = $2,500` for either partner content or the gateway channel. This excludes seller labor after the call, so the $5,000 cap is not guaranteed by the calculator funnel alone.

## $1M ARR scenario

At $24,000 ARR per customer, 42 customers represent `$1,008,000 ARR`. At a 0.4% report-to-customer rate, the funnel needs `42 / 0.004 = 10,500` completed reports over 18 months, or about 584 reports per month. That is a stretch scenario, not a forecast. It requires the public tool to earn repeat community distribution, partner placements to convert, Meterline's gateway channel to be available, 2% of reports to qualify for calls, and 20% call close rate to hold. If actual completion-to-call conversion stays below 1% after 500 completed reports, revisit the offer and targeting before increasing acquisition volume.

## Calculator cost model

The calculator reports modeled LLM spend, not Meterline revenue or customer
profit. Baseline spend is monthly request volume multiplied by the per-request
input and output token costs from the catalog row selected by prompt length.
The deterministic lever order is model downgrade, prompt caching, batch,
easy-task routing, then the separate Meterline committed-capacity scenario.
Each stage reports its incremental savings and the engine checks that baseline
minus final modeled spend equals the sum of those savings.

Caching assumes one initial write per qualifying request stream, chooses the
least expensive listed write TTL, and charges reads for later repeated-prefix
tokens; expiration and cache misses are not modeled.
Batch-eligible requests and cache-priced requests are separate segments, so the
engine does not stack discounts on the same traffic. It routes 20% of
non-batched classification/extraction or summarisation requests only when the
workload permits the small tier. A flat 20% committed-capacity assumption is
shown separately and is excluded from ordinary modeled savings. These are
scenario assumptions, not measured customer outcomes or a guarantee of
provider cache hits.

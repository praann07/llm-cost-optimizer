# Pricing Sources

The application catalog uses standard USD prices per 1 million tokens. Each
active row below has an official source and the date it was checked. Cached
input is listed separately; it is not included in the uncached input price.
The executable source of truth is
[`web/src/lib/catalog/catalog.json`](web/src/lib/catalog/catalog.json), and
`npm --prefix web run check:prices` flags price rows more than seven days old.

## OpenAI

Official pricing: <https://developers.openai.com/api/docs/pricing> — checked
2026-12-16. Prompt caching:
<https://developers.openai.com/api/docs/guides/prompt-caching> — checked
2026-12-16. Batch:
<https://developers.openai.com/api/docs/guides/batch> — checked 2026-12-16.

| Model | Input-token band | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| GPT-6.3 Astra | 0–272,000 | $8 / $0.40 / $40 | 2026-12-16 |
| GPT-6.3 Astra | 272,001+ | $16 / $0.80 / $80 | 2026-12-16 |
| GPT-6.2 Sol | 0–272,000 | $2 / $0.10 / $10 | 2026-12-16 |
| GPT-6.2 Sol | 272,001+ | $4 / $0.20 / $20 | 2026-12-16 |
| GPT-6 Luna | 0–272,000 | $0.10 / $0.005 / $0.50 | 2026-12-16 |
| GPT-6 Luna | 272,001+ | $0.20 / $0.01 / $1 | 2026-12-16 |

Cached reads are 5% of uncached input for this catalog. The verified cache
write multipliers are 1.25x for the 30-minute lifetime and 2.5x for the
12-hour lifetime. The Batch API costs 50% less with a 24-hour completion
window. The engine must not combine cache and batch savings unless a
model-specific interaction is verified.

## Anthropic

Official pricing: <https://platform.claude.com/docs/en/about-claude/pricing> —
checked 2026-12-16. Prompt caching:
<https://platform.claude.com/docs/en/build-with-claude/prompt-caching> —
checked 2026-12-16. Batch:
<https://platform.claude.com/docs/en/build-with-claude/batch-processing> —
checked 2026-12-16.

| Model | Input-token band | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| Claude Opus 5.5 | All documented prompt lengths | $4 / $0.20 / $20 | 2026-12-16 |
| Claude Sonnet 5.5 | All documented prompt lengths | $2 / $0.10 / $10 | 2026-12-16 |
| Claude Haiku 5.5 | 0–100,000 | $0.10 / $0.01 / $0.50 | 2026-12-16 |
| Claude Haiku 5.5 | 100,001+ | $0.50 / $0.05 / $2.50 | 2026-12-16 |

Cached reads are 5% of base input for Opus 5.5 and Sonnet 5.5, and 10% for
Haiku 5.5. Cache writes cost 1.25x for a five-minute TTL and 2x for a
one-hour TTL. Batch processing is 50% less; the provider says most batches
finish in under an hour but does not state a hard completion time.

## Google Gemini

Official pricing: <https://ai.google.dev/gemini-api/docs/pricing> — checked
2026-12-16. Context caching:
<https://ai.google.dev/gemini-api/docs/caching> — checked 2026-12-16. Batch:
<https://ai.google.dev/gemini-api/docs/batch-api> — checked 2026-12-16.

| Model | Input-token band | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| Gemini 4 Carbon | All documented prompt lengths | $4 / $0.20 / $20 | 2026-12-16 |
| Gemini 4 Neon | All documented prompt lengths | $3 / $0.15 / $15 | 2026-12-16 |
| Gemini 4 Hydrogen | All documented prompt lengths | $1.50 / $0.075 / $7.50 | 2026-12-16 |

Gemini 4 supports implicit caching only. A matching prefix must reach 4,096
tokens; cached reads are 95% cheaper and have no storage fee. As checked,
there is no cache-write surcharge. The documented change effective
2027-01-12 adds a 1.25x cache-write price. Batch costs 50% of interactive
pricing, targets a 24-hour turnaround, and supports context caching at the
standard cache rates.

## Mistral

Official pricing: <https://docs.mistral.ai/inference/pricing> — checked
2026-12-16. Prompt caching:
<https://docs.mistral.ai/inference/conversations/advanced/prompt-caching> —
checked 2026-12-16. Batch:
<https://docs.mistral.ai/inference/batch-processing> — checked 2026-12-16.

| Model | Input-token band | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| Mistral Large 4 | All documented prompt lengths | $0.70 / $0.07 / $2.10 | 2026-12-16 |
| Mistral Small 4 | All documented prompt lengths | $0.15 / — / $0.60 | 2026-12-16 |
| Ministral 3 3B | All documented prompt lengths | $0.10 / — / $0.10 | 2026-12-16 |

Prompt-cache-key is best-effort and uses 64-token cache blocks; prefixes under
64 tokens do not hit. Large 4 has an explicit cached-input price; the pricing
table lists no cached-input price for Small 4 or Ministral 3 3B, so those
models receive no cache savings in the catalog. Batch processing is 50% off.
No hard completion time or cache/batch stacking rule is assumed.

## DeepSeek

Official pricing and current API model IDs:
<https://api-docs.deepseek.com/quick_start/pricing/> — checked 2026-12-16.
Context cache:
<https://api-docs.deepseek.com/guides/kv_cache/> — checked 2026-12-16.

| Model ID | Input-token band and rate period | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| `deepseek-v4-pro` | Peak; all documented prompt lengths | $1.32 / $0.044 / $3.96 | 2026-12-16 |
| `deepseek-flash` | Peak; all documented prompt lengths | $0.30 / $0.006 / $1.20 | 2026-12-16 |

The official page also lists lower off-peak rates, but the catalog uses peak
rates rather than guessing when a workload will run. Caching is automatic and
best-effort; exact matching of a persisted prefix unit is required. The direct
API pricing page lists no batch discount, so batch savings are not applied.
Only two current direct-API model IDs are listed. Retired model names are not
reintroduced as additional tiers.

## Hosted open-weight models: Fireworks AI

Official pricing: <https://docs.fireworks.ai/serverless/pricing> — checked
2026-12-16. Prompt caching:
<https://docs.fireworks.ai/guides/prompt-caching> — checked 2026-12-16. Batch:
<https://docs.fireworks.ai/guides/batch-inference> — checked 2026-12-16.

| Model ID | Input-token band | Input / cached input / output (USD per 1M) | Checked |
| --- | --- | --- | --- |
| `accounts/fireworks/models/muse-spark-open` | Standard serverless | $1.25 / $0.15 / $4.25 | 2026-12-16 |
| `accounts/fireworks/models/deepseek-v4p1-flash-1214` | Standard serverless | $0.15 / $0.003 / $0.60 | 2026-12-16 |
| `accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b` | Standard serverless | $0.05 / $0.01 / $0.20 | 2026-12-16 |

Caching is enabled by default, but the discount varies by model; the
cached-input column above is the price used. The current Batch guide says new
jobs are paused, even though older guide content describes a 50% discount.
Therefore batch is marked unavailable and no batch savings are modeled.

## Update rule

Before a recommendation is released, re-check each active row against its
official source and run `npm --prefix web run check:prices`. A price row older
than seven days fails the check. If a price, model ID, cache rule, or batch
availability cannot be verified, mark it unverified and exclude it from
calculations until refreshed.

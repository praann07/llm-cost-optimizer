# CONSTRAINTS

Strict blacklist. Modifying anything on this list requires explicit user approval in writing first.

## Never

- **Never put a secret anywhere in the repo** — no API keys, tokens, database passwords, or Resend keys. Env vars only.
- **Never use an LLM for cost calculation, recommendations, or lever math.** The cost engine stays deterministic code (arithmetic + lookups). LLM is used for plain-English intake (turning user prose into structured workload lines) and nowhere else.
- **Never fabricate** pricing, model tiers, benchmark links, build hours, customer conversations, or test results. Mark unknowns as unverified or "not yet built".
- **Never skip or weaken schema validation** on LLM output. Zod schema, hard 10-second server-side timeout, manual-form fallback, all mandatory.
- **Never commit to `main` without green CI** (lint + type-check + tests). The latest commit on `main` must show green checks.
- **Never disable or bypass** the rate limit, daily spend cap, input-length cap, or abuse controls on the LLM endpoint.
- **Never rename or delete the required assignment root files** (README.md, ARCHITECTURE.md, BUILD_LOG.md, RETRO.md, TESTS.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md, GTM.md, UNIT_ECONOMICS.md, CUSTOMER_CONVERSATIONS.md, LANDING_COPY.md, METRICS.md). Renaming breaks the automated submission filter.
- **Never hardcode model IDs, per-token prices, or benchmark numbers** without citing the official source in PRICING_SOURCES.md / MODEL_TIERS.md and the date checked.
- **Never commit files that were not created for this project** (personal documents, credentials, private notes, other-project files).

## Requires approval

- New dependencies (not on the approved list in DEPENDENCIES.md).
- Changing the database, deployment target, or hosting provider.
- Changing the cost-engine calculation logic or lever ordering.
- Changing the required file names or format of any required deliverable.
- Changing the intake schema (workload lines, task types, quality tiers) — the user review screen and results page depend on it.
- Changing abuse protection thresholds or the daily spend cap.
- Any destructive git operation (`reset --hard`, `clean -fdx`, force push, deleting branches/tags).

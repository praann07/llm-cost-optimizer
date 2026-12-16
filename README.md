# LLM Cost Optimizer

Project bootstrap. The 15 operating-system files in this repo are the Day-1 foundation.

**Status: in progress (Day 1). No code yet. Nothing deployed.**

See HANDOVER.md for the full context, DECISIONS.md for stack choices, ARCHITECTURE.md for the system map, and ROADMAP.md for the 6-day plan.

## Repo layout (planned)

- `ARCHITECTURE.md`, `FLOW.md` — system map and data flow
- `CONSTRAINTS.md` — blacklist and approval gates
- `DECISIONS.md` — decision log
- `HANDOVER.md` — persistent project context for any new session
- `CHECKLIST.md` — verification process
- `BUGS.md` — running record
- `ROADMAP.md` — prioritized Day 1 → 6 plan
- `ROLLBACK.md` — recovery procedures
- `DEPENDENCIES.md` — approved dependency registry
- `DIFFS.md` — audit log of approved changes
- `ENV.template.md` — plain-English env-var guide (no values)
- `MODELS.md` — which AI models contributed, honestly
- `MENTAL-MODEL.md` — plain-English system explainer

The 14 assignment-required files (README, ARCHITECTURE, BUILD_LOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS) are being built out across the 6-day window. This README will be replaced by the full required format on Day 5–6. Category-specific docs in this repo are not duplicates of the assignment deliverables; they are the project's operating system.

## Deploy

Not deployed yet. Stack chosen: Next.js 15 + Vercel (see DECISIONS.md).

## Env vars

See ENV.template.md. No secrets in the repo.

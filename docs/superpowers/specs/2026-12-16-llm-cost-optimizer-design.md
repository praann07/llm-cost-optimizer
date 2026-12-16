# LLM Cost Optimizer — Product and Technical Design

**Date:** 2026-12-16
**Status:** Approved direction; implementation is in progress. M9 sharing and the M10 consent-based lead flow are implemented locally and mock-verified; live Supabase and Resend verification remain pending.
**Source brief:** `ASSIGNEMTNT INPUT\Web Dev Assignment 2026 Credex.md`
**Product name:** Not selected; use “LLM Cost Optimizer” as a neutral working label until the candidate chooses a collision-checked name.

## Goal and users

The LLM Cost Optimizer is a free, no-login web app for engineering leads and technical founders who want to understand whether their production LLM workload could cost less without blindly sacrificing quality. A visitor can enter several workloads, optionally use AI to draft structured inputs, review every inferred field, and receive a source-backed estimate before being asked for an email.

The app must be useful when the LLM provider is unavailable, rate-limited, or not configured. It estimates savings; it does not promise equivalent quality or guaranteed savings.

## Scope and user journey

The MVP includes all six required features:

1. A validated, multi-line manual workload form covering provider/model, monthly requests, average input/output tokens, task type, quality requirement, repeated-prefix share, and batch-eligible share. It supports OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and a hosted open-weight provider (for example, Groq-hosted Llama), with a flagship, mid-tier, and smaller model for each. Task types are chat, classification/extraction, summarisation, code generation, RAG/Q&A, and agentic/multi-step. Quality requirements are “must stay frontier,” “good enough is fine,” and “cheapest that works.” Drafts persist across reloads without storing lead identity.
2. Optional plain-English intake through one server-side LLM endpoint. The endpoint returns schema-validated structured draft data. The user sees and edits inferred values before calculation. The manual path works with AI disabled.
3. A deterministic cost engine that uses dated official prices and evidence-backed task tiers. It calculates baseline cost, eligible model alternatives, caching, batch, routing, and the separately labeled hypothetical 20% Meterline committed-capacity discount.
4. A responsive results page with current and modeled monthly spend, annualized savings, per-line reasons, three eligible model comparisons, and incremental lever contributions. Savings above $1,000/month may show a Meterline call-to-action; savings below $50/month or no defensible savings are stated honestly, with a price-alert option.
5. Explicitly requested report/lead saving through Supabase Postgres and report-link email through Resend. Email is requested only after results are visible; company name, role, and monthly spend band are optional lead fields. Email delivery failure must not discard a saved report or appear successful.
6. A hard-to-guess public report URL and dynamically generated Open Graph/Twitter preview. Public report data is allowlisted and contains no email, company name, or other personal data.

Defer live model comparisons, CSV import, price-change alerts, embeds, and launch-post work until all six MVP features function end to end.

## Architecture and data flow

Use the current supported Next.js App Router with strict TypeScript, server routes for external services, and a small accessible component layer. Deploy on Vercel. Use Supabase Postgres for reports, consented leads, rate limits, and atomic daily LLM spend reservations. Use Resend for transactional email. Use the existing compatible test runner or Vitest; CI runs lint, type-check, and tests without calling external AI APIs.

```mermaid
flowchart LR
  Visitor --> Form[Manual form or plain-English draft]
  Form --> Review[Validate, mark inferred fields, user reviews]
  Review --> Engine[Deterministic cost engine]
  Catalog[Official prices and task tiers] --> Engine
  Engine --> Results[Results and lever breakdown]
  Results -->|explicit save/share| Server[Next.js server routes]
  Server -->|allowlisted public projection| DB[(Supabase Postgres)]
  Server -->|optional email and consent| DB
  Server -->|report link| Email[Resend]
  DB --> Share[Public report and dynamic OG image]
  Form -->|optional, bounded request| Intake[Server-side intake route]
  Intake --> Guard[Schema, rate limit, daily spend reservation]
  Guard --> LLM[One configured low-cost LLM]
  LLM --> Review
  Guard -->|failure or cap reached| Manual[Clear message and manual form]
```

Manual workload input is the default complete path. Plain-English intake sends a bounded description to the server only; the server applies length and per-IP limits, reserves a conservative amount against a shared daily budget, calls the configured provider with a timeout and bounded output, validates the response at runtime, and returns a draft with inference metadata. Invalid output, provider errors, timeout, rate limit, and exhausted budget produce a clear message and preserve manual entry. No LLM output is trusted as cost, price, recommendation, or quality evidence.

The pure cost engine consumes validated workload data and a versioned catalog. Results and charts use the same engine output so their totals cannot drift. A saved report is generated only after an explicit user action; the server writes a privacy-safe public projection separately from contact fields. The public route reads only this projection. Email errors are reported explicitly and do not erase the report.

## Cost and recommendation rules

Record official source URLs, units, and check dates for all prices and cache/batch rules. Document task-specific tiers and evidence in `MODEL_TIERS.md`; label judgment and benchmark limitations. Do not recommend unsupported or ineligible models.

Calculate baseline cost first. Choose a target model that meets the selected quality requirement, then calculate the proposed workload over mutually exclusive request segments. Apply eligible cache and batch price paths to the actual requests/tokens once; model routing as a split of requests rather than another discount on those same requests. Display sequential incremental contributions and enforce `baseline - final modeled cost = total savings` before the separately labeled committed-capacity assumption. Never combine independent lever estimates when their traffic overlaps.

Unknown token counts or eligibility remain visible as assumptions/unknowns; do not silently substitute facts. Validate nonnegative volumes and percentage bounds before calculation. Tests include hand-checked fixtures and lever-interaction cases.

## Secrets, privacy, and abuse protection

- Keep all API credentials out of source control, browser bundles, logs, and chat. Use local untracked environment settings for development and the hosting provider's secret environment settings in deployment.
- The Supabase URL and public/publishable key may be used where appropriate; privileged database credentials remain server-only. Public access must not read lead/contact records.
- Store contact fields separately from the public share projection. Use an allowlist to construct public reports; never depend on stripping a few sensitive fields from a private record.
- Use a dedicated LLM key for this app. Apply bounded input/output, timeout, per-IP rate limits, and a shared atomic daily spend reservation capped at $5. Reserve the conservative maximum cost before the call and settle against reported usage afterward. Use provider-side limits where available. If reliable spend estimation is unavailable, fail closed for AI intake and retain manual entry rather than claiming an unenforced cap.
- Send no email and create no public report until the user explicitly chooses the corresponding action.
- Minimize stored data and routine logs; do not log raw prompts or full lead payloads by default.

The operator must enter credentials locally or in the relevant dashboard. The implementation and setup guide use placeholder variable names only; secrets are never requested in chat.

## Verification and release criteria

- At least eight automated tests pass: at least five cost-engine tests including non-double-counting, and at least two runtime intake-schema validation tests.
- CI runs lint, type-check, and tests on every push to `main`.
- Test manual and AI-disabled flows, valid and invalid intake, timeout, rate-limit and daily-cap behavior, review-before-calculate, representative provider eligibility, result reconciliation, PII exclusion, report retrieval, email success/failure, and share metadata.
- Verify deployed behavior in a logged-out browser. Mobile Lighthouse targets are Performance >=85, Accessibility >=90, and Best Practices >=90.
- Do not claim features, interview findings, scores, commits, or deployment evidence until they are actually observed. Three customer conversations must be conducted by the candidate and documented truthfully.
- The final submission must include the exact assignment-required root files, a public repository and live deployment, green latest CI, and submission before 2026-12-21 11:59 PM IST. Preserve a final-day verification buffer.

## Scale path

The MVP targets a small take-home workload. Before 10,000 reports/day, move daily spend reservations and rate limits to a strongly consistent shared service or database operation with contention monitoring; queue email delivery; add retention and deletion policies, observability, load tests, and operational alerts. Keep cost math deterministic and versioned; scaling must not change its semantics.

# MENTAL-MODEL

Plain-English explanation of how the entire system works, including core assumptions, business logic, and design philosophy.

## One sentence

Visitor describes their LLM workload (in English or via a manual form), the tool deterministically computes today's spend and what an optimized stack would cost, then captures the lead and offers a call with Meterline if the savings are worth it.

## Core assumptions

1. The visitor is an engineer or founder who pays for LLM APIs and has never revisited their model choice.
2. The visitor is willing to describe their workload in plain English (we turn that into fields) or fill a form.
3. The visitor does not have time to hand-calculate per-token math, batch windows, or routing — that's the job of the tool.
4. The tool is free. The lead capture (email + optional company/role) is the value exchange.
5. The visitor has enough savings ($1,000+/month) to be worth a Meterline call; below that, the offer changes ("tell me when prices drop").

## The business logic in plain English

- Current cost = (requests × input tokens × input price) + (requests × output tokens × output price), with per-token prices from PRICING_SOURCES.md.
- Optimization = apply levers in order: downgrade to the cheapest adequate model → apply caching to the repeated prefix → apply batch discount to the batchable share → apply routing (easy requests to small model) → apply Meterline's 20% committed discount last.
- Savings = current cost - optimized cost. Report monthly and annual.
- The engine is deterministic and auditable: every number traces to a price or a tier placement, both cited.
- The intake is the only place AI is used. The tool must still work if the AI call fails — falls back to manual form.

## Design philosophy

- AI where it helps: intake (the boring, high-friction part of the manual form).
- Deterministic where correctness matters: cost calculation and recommendations.
- Honest under-state: if the savings are small or the setup is already efficient, say so. Never invent savings.
- Shareable by default: results have a public URL with an OG image — that's the growth loop.
- Lead capture after value: never before. The visitor sees the report first, then the email form.

## Failure modes by design

- LLM fails → manual form fallback. No silent degradation.
- Zod fails on intake output → user sees the failure reason and falls back to manual.
- Daily spend cap hit → intake returns a clear "cap reached" state; manual form still works.
- Public URL requested but report doesn't exist → 404 (or an honest empty state).

## What this system is NOT

- Not a benchmarking tool.
- Not a usage dashboard — the visitor describes the workload; they don't upload logs.
- Not a CRM.
- Not real-time price monitoring — prices are as of the date cited, re-checked at submission.

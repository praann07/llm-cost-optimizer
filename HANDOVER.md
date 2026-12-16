# HANDOVER

Persistent context for any new session. Read this before working on the repo.

## Project

LLM Cost Optimizer — a free web app for the Meterline (fictional) Web Development Intern assignment (Round 1).
Deadline: 2026-12-21, 11:59 PM IST. Submission: Google Form at mspb23012007@gmail.com (you submit; I don't).

## One-line pitch
A cold visitor describes their LLM workload (plain English or manual form) and gets an instant, deterministic cost breakdown: today's spend, cheaper models that meet their quality bar, missing pricing levers, and monthly + annual savings. Results are shareable publicly; leads are captured before the report is shared.

## Current state (2026-12-16, Day 1)

- Repo created and pushed to GitHub. This file set is the bootstrap.
- Code is NOT built yet. Nothing is deployed. No screenshots exist.
- The single source of truth for the assignment is the plan MD and PDF in the Desktop folder.

## Key facts to never lose

- The 6 MVP features (multi-line intake, plain-English AI intake, deterministic cost engine, results page, lead capture, shareable URL) are all required.
- AI is used ONLY for plain-English intake. Not for math, not for scoring.
- The three customer conversations (CUSTOMER_CONVERSATIONS.md) are real people; do not invent them.
- Submission: Google Form, email mspb23012007@gmail.com, public GitHub repo, live URL, all 14 required files at root.
- Lighthouse on deployed URL: Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90.

## Build plan (Day 1 → 6)

Day 1: scaffold + pricing verification + cost engine + tests. Day 2: intake + UI. Day 3: results + charts + shareable URL. Day 4: leads + Abuse Protection. Day 5: docs refresh + CI green. Day 6: deploy + submission prep.

## Where things live
- Desktop folder: `C:\Users\Som Praneeth\Desktop\Web Dev Assignment 2026 Credex\` (assignment PDF + plan MD + this repo at `llm-cost-optimizer\`)
- GitHub repo: `praann07/llm-cost-optimizer` (public)

## How to continue

1. `cd` into the repo. 2. `git log --oneline -5` to see the latest state. 3. `TODO` items in ROADMAP.md. 4. Read DECISIONS.md before changing architecture. 5. Never re-litigate the stack choices without an explicit reversal condition in DECISIONS.md.

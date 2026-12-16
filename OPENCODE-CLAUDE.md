# OPENCODE-CLAUDE

Global coding standards, styling rules, and AI operating instructions for this project. Same source of truth for opencode (this agent) and Claude Code (and other AI sessions) on the same repo.

## Repo-level rules

- TypeScript strict mode. No `any`. No `// @ts-ignore` without a one-line reason in the next commit.
- Path alias `@/` for all repo imports.
- All server routes live in `app/api/`. Client components in `app/` or `components/`. Plain logic in `lib/`. Tests in `tests/`.
- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`. No `update` / `wip` commits.
- Every PR requires green CI (`.github/workflows/ci.yml`): lint + type-check + tests. Latest commit must show green.
- Repo is public. No secrets in any commit. `.env` files in `.gitignore`.
- Never bypass abuse controls, rate limits, or the daily spend cap.
- No hardcoded prices, model IDs, per-token costs, or benchmark numbers without a source and date.
- Components are accessible by default: semantic HTML, labels, alt text, visible focus, contrast ≥ 4.5:1.

## Code quality

- Functions under 50 lines. No nested ternaries. Extract early.
- Named exports. Barrel `index.ts` only where genuinely useful (not by default).
- Every cost-engine function is pure and testable. Every LLM-output parser has a zod schema test.
- Tests run with `vitest run`. Type-check with `tsc --noEmit`. Lint with `next lint`.
- No dead code, no commented-out blocks.

## Styling

- Tailwind theme is defined in `tailwind.config.ts`. No arbitrary inline styles for layout; use Tailwind utilities.
- shadcn/ui components use their defaults unless you have a specific, documented reason to change them.
- Typography scale stays within Tailwind's default scale. No raw px unless clearly justified.
- No external fonts; use `next/font`.

## AI operating rules

- AI is used ONLY for plain-English intake (and for small, verifiable refactors). Never for cost math, recommendations, quality tiers, pricing, or customer conversations.
- Honest logging. Do not fabricate hours, decisions, conversation quotes, or test results.
- If you do not know something, say so. Mark unknowns as "unverified" in PRICING_SOURCES.md / MODEL_TIERS.md.
- One task at a time. Use `docs/agent-notes/PROJECT_CONTEXT.md` as the single source for working decisions and constraints.
- Commit often. One logical change per commit.

## What AI sessions must do on every task

1. Read `docs/agent-notes/PROJECT_CONTEXT.md` and the single current plan under `docs/superpowers/plans/` before starting.
2. Confirm task is in scope (one task at a time).
3. If a durable project decision changes, update `docs/agent-notes/PROJECT_CONTEXT.md` in the same commit.
4. Write/extend the related test before writing the feature.
5. Verify with the current plan's milestone checks before claiming done.
6. Update the relevant assignment deliverable alongside the code; do not create duplicate working logs.

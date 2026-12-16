# DEPENDENCIES

Approved dependency registry. Nothing gets added to package.json without an entry here first.
Nothing is installed yet — this is the Day-1 plan of record.

## Runtime

| Package | Purpose | Status |
| --- | --- | --- |
| `next` (15.x, App Router) | Framework, SSR, server routes | planned |
| `react`, `react-dom` (19.x) | UI | planned |
| `typescript` (5.x) | types, strict mode | planned |
| `tailwindcss` (v4 or v3) | styling | planned |
| `shadcn/ui` + `radix-ui` primitives | component library | planned |
| `zod` (3.x) | schema validation (intake output, form input) | planned |
| `@supabase/supabase-js` | server-side DB access | planned |
| `resend` | transactional email (report link) | planned |
| `recharts` or `visx` | lever chart on results page | planned |
| `lucide-react` | icons | planned |

## Dev

| Package | Purpose | Status |
| --- | --- | --- |
| `vitest` | unit tests (cost engine, zod validation) | planned |
| `@vitejs/plugin-react` + `jsdom` | unit-test environment | planned |
| `@testing-library/react` | component tests | optional |
| `eslint` + `eslint-config-next` | linting | planned |
| `next/font` (built-in) | font loading (no external font deps) | built-in |

## NOT approved (without explicit approval)

- Any UI template/site-builder library (the brief forbids Wix/Webflow/Framer/Bubble).
- Any LLM provider SDK other than the one for intake (no math, no recommendations).
- Any heavy charting/animation library not needed for the main path.
- Anything that pulls remote JS at runtime from unknown origins (no dynamic CDN imports).

## Rejected / deferred

- `@anthropic-ai/sdk` — use direct fetch to the Messages API for intake to keep the bundle small and the timeout explicit. Approved if the SDK's DX simplifies the 10s-timeout pattern; revisit at Day 2.
- `ai` (Vercel AI SDK) — tempting, but the explicit timeout + zod validation pattern matters more for the intake; keep the dependency surface small.

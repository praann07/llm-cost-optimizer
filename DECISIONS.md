# DECISIONS

Decision log for this project. Format: decision — why — date — reversal condition.

## 2026-12-16

### Stack: Next.js 15 + TypeScript + Tailwind + shadcn/ui
Why: single deployable repo, App Router give us server routes (intake, leads, OG images) and SSR, portfolio-quality default, strong first-pass automated review compatibility.
Reversal: if the assignment is re-scoped to a SPA, move to Vite + React and keep the same data flow; do NOT rewrite in a weaker framework to save time.

### Deploy: Vercel
Why: native Next.js, `next/og` for OG images, Edge runtime, no config surprises. NOT GitHub Pages (static-only; cannot run LLM intake, lead capture, transactional email, or OG generation; and Pages is not on the allowed deploy list).
Reversal: Netlify or Cloudflare Pages are acceptable fallbacks if Vercel is unavailable.

### Database: Supabase (planned default)
Why: one dashboard, Postgres table storage, free tier, clean server-side access via `@supabase/supabase-js`, matches the brief's first-listed option.
Reversal: Neon / Cloudflare D1 / Firebase are acceptable alternatives — your credentials, your call.

### LLM provider for intake: Google AI Studio free tier now; Anthropic once a paid key exists
Why: free tier with no card allows real testing without spending; Anthropic (Claude Haiku-class) is the better structured-output choice but needs a paid key.
Reversal: if you have a paid Anthropic key, switch to it; the zod schema and fallback do not change.

### AI is never used for the math
Why: cost calculation, recommendations, and lever math must be deterministic, reviewable, and auditable. The LLM only turns English into structured fields.
Reversal: never.

### Lever ordering in the cost engine
Downgrade → caching → batch → routing → committed discount. Never apply caching savings on a model you recommend replacing. Document the order in the UI.
Why: lever interaction is where sloppy tools double-count.
Reversal: none until the engine is rewritten with interaction modeling.

### Committed capacity assumption: flat 20% off list price
Why: the brief says to assume a flat 20% and say so. No real pricing for it exists.
Reversal: if the brief or a real Meterline offer changes.

### Email: Resend
Why: free tier, simple API, transactional deliverability.
Reversal: Postmark or SES free tier if Resend is unavailable.

### Storage of reports: ephemeral + shareable
Why: each report gets a unique public URL; email/company name are stripped from the public version. Not a full CRM.
Reversal: none.

### Quality tiers per task type
Why: recommendations must be defensible; every placement in MODEL_TIERS.md needs a public source or an explicit "judgment" note.
Reversal: none.

### Work path: everything lives under the Desktop folder
Why: single source of truth for this assignment; no scattered scratch directories.
Reversal: none.

# Build Log

Hours are placeholders for candidate confirmation. Entries must be reconciled with `git log`; do not fill future days or claim unshipped work.

## Day 1 — 2026-12-16
**Hours worked:** [Candidate confirmation required]
**Shipped today:** Consolidated working notes into one canonical context and one implementation plan; scaffolded the strict Next.js app and workload schema/tests; added the landing shell, CI workflow, Supabase schema, and secret-safe environment checker; committed the sourced 21-row model catalog and seven-day price check in `4439621`; implemented the deterministic, staged cost engine with 18 focused tests in `5aa7e6f`; added the accessible multi-line form with versioned local drafts in `03a8aa3`; added optional Gemini intake, atomic Supabase rate/spend guards, strict response validation, review-before-validation, and mocked tests in `49fdf4d`; connected validated workloads to the deterministic results view with per-line comparisons, threshold states, and an accessible savings chart/table in `fed2720` (58 tests, lint, type-check, and production build passed); implemented M9 explicit sharing with 256-bit IDs, server-side recalculation, an allowlisted public projection, public JSON/page routes, and dynamic OG/Twitter metadata in `81a73ac`, verified against a local in-memory Supabase-compatible stub (75 tests, lint, type-check, production build, and diff check passed); implemented M10 consent-based lead storage and rate limiting in `bc72d9e` and the results/UI flow in `03287c1` (87 tests, lint, type-check, production build, and local browser checks passed; no real delivery was attempted).
**Learned:** Keep assignment-required deliverables distinct while consolidating internal notes; provider-wide cache and batch claims can have model-specific exceptions (Mistral has no cached price for two catalog models, and Fireworks currently has batch paused); cache and batch savings must use disjoint request segments; if browser storage fails, preserve in-memory input and surface the failure; dynamic model IDs should come from the catalog; pending AI review must survive reload; local checks do not substitute for GitHub CI; mobile charts need readable labels and a scrollable surface, with a data table as an alternative; Edge OG routes must not import Node-only dependencies, even transitively; the share-link container's inherited flex wrapping caused a mobile page overflow, fixed by disabling flex wrapping on narrow screens; production dependency audit found no advisories and stylesheet contrast checks found no WCAG AA failures.
**Stuck on:** GitHub CI confirmation and Vercel deployment await explicit approval/access; the Supabase project settings and optional Gemini key are absent from `web/.env.local`, so live intake, share persistence, and lead storage/migrations are unverified; local migration verification needs the Docker daemon; Resend credentials and a verified sending domain are absent, so real email delivery has not been attempted; DeepSeek's current direct API lists only two active model IDs, so a third tier cannot be sourced; app-name collision checks remain.
**Tomorrow:** Continue M15 after the local file, price, and documentation checks. Live URL/incognito verification, candidate hours/ratings, real interviews, credentials, domain verification, and deployment remain human-dependent.

**M12 addendum (commit `37ad801`):** Completed GTM, unit-economics, metrics, and landing-copy documents. All four are within their documented word limits; the GTM validator found no failures and flagged unvalidated channels, messaging, customer proof, and budget as open rather than inventing evidence. The engine example uses the app's initial workload and catalog rates checked 2026-12-16.

**M13 support addendum (commit `b222e1d`):** Prepared warm/community outreach drafts, a five-question behavior-first 10–15 minute script, and three blank assignment record templates. No outreach was sent, no interviews or quotes are claimed, and no interview-driven product change is possible until the candidate shares real notes.

**M14 addendum (commit `e95cc12`):** Added three genuine mobile screenshots from the local production build and labeled them as not deployed; the demo-video link remains a candidate recording slot. Corrected the test inventory to reflect the verified 87-test/21-file suite. Drafted RETRO answers 1–4 from recorded events and added a Git-ignored private event note; candidate voice review and all five self-ratings remain pending.

**M15 local addendum:** Added `check:submission` to validate required files, word limits, screenshot links, real interview entries, retrospective self-ratings, six-day build-log hours, and distinct commit dates. Three focused checker tests pass. On 2026-12-16, all 90 tests, lint, type-check, production build, and the 21-row price freshness check passed; the submission gate currently reports only human-dependent completion blockers. Live CI, prices after this check, and deployment were not verified.

**M15 checker commit:** `e345921` (`feat: add submission readiness checks`).

## Day 2 — 2026-12-17
**Hours worked:** [Candidate confirmation required]
**Shipped today:** [Record from git log after work is complete.]
**Learned:** [Record an observed lesson.]
**Stuck on:** [Record actual blocker or "None."]
**Tomorrow:** [Record next milestone.]

## Day 3 — 2026-12-18
**Hours worked:** [Candidate confirmation required]
**Shipped today:** [Record from git log after work is complete.]
**Learned:** [Record an observed lesson.]
**Stuck on:** [Record actual blocker or "None."]
**Tomorrow:** [Record next milestone.]

## Day 4 — 2026-12-19
**Hours worked:** [Candidate confirmation required]
**Shipped today:** [Record from git log after work is complete.]
**Learned:** [Record an observed lesson.]
**Stuck on:** [Record actual blocker or "None."]
**Tomorrow:** [Record next milestone.]

## Day 5 — 2026-12-20
**Hours worked:** [Candidate confirmation required]
**Shipped today:** [Record from git log after work is complete.]
**Learned:** [Record an observed lesson.]
**Stuck on:** [Record actual blocker or "None."]
**Tomorrow:** [Record next milestone.]

## Day 6 — 2026-12-21
**Hours worked:** [Candidate confirmation required]
**Shipped today:** [Record from git log after work is complete.]
**Learned:** [Record an observed lesson.]
**Stuck on:** [Record actual blocker or "None."]
**Tomorrow:** Submit by 18:00 target, leaving time before the 23:59 IST deadline.

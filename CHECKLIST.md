# CHECKLIST

Verification process used to prove a change works before any code is considered complete.

## Before committing

- [ ] `git status` is clean (only intended files).
- [ ] The change has a test, or was intentionally test-exempt (docs/config/chore) and is in DIFFS.md.
- [ ] No secrets in the diff: `git diff --cached --name-only | xargs grep -i -E "(key|secret|password|token|\.env)"` returns nothing.
- [ ] Conventional commit format; message matches the real change.

## Before claiming a feature is done

- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` (or `tsc --noEmit`) passes.
- [ ] `npm test` (or `vitest run`) passes, with at least the cost-engine and zod-validation tests green.
- [ ] `npm run build` succeeds.
- [ ] Browser smoke test: intake form → manual form → cost engine → results render, with no console errors.
- [ ] Accessibility spot check: form labels, keyboard navigation, alt text, contrast.
- [ ] Deploy is reachable in an incognito window (production smoke test).
- [ ] Lighthouse run: Performance >= 85, Accessibility >= 90, Best Practices >= 90.

## Before submission

- [ ] All 14 required files at the repo root.
- [ ] GitHub Actions latest commit: green.
- [ ] Live URL reachable in an incognito window.
- [ ] Git log has commits on at least 5 distinct days.
- [ ] All 8+ tests listed in TESTS.md, all passing.
- [ ] PRICING_SOURCES.md has a URL + checked date for every price.
- [ ] MODEL_TIERS.md has a source or a "judgment" note for every placement.

# Product Metrics

**Status:** Instrumentation proposal; no production analytics are configured and no results are claimed.

## North Star

The North Star is **monthly qualified reports voluntarily shared**. A qualified report is a validated workload with a reconciled baseline and eligible alternatives, for which a user explicitly created a share link. Savings can be zero; a zero-savings report still counts if it gives the user a transparent, source-backed result. This measures useful value and the lead-generation loop, not visits or daily activity. The tool is expected to be used occasionally, so daily active users would misrepresent its purpose.

## Input metrics

1. **Valid workload completion rate:** valid reports divided by form starts. This identifies whether the manual form is understandable and whether the optional intake improves completion.
2. **Report-save/share rate:** explicit saves or shares divided by valid reports. This tests whether the result feels useful enough to keep or distribute.
3. **Qualified lead rate:** consented contact requests divided by reports above the stated Meterline-fit threshold. This measures the intended lead path without hiding results behind email.

## First instrumentation

Start with privacy-minimizing events: `workload_started`, `workload_validated`, `results_viewed`, `report_shared`, `lead_consent_submitted`, and `report_email_accepted` or `report_email_unconfirmed`. Store event type, coarse timestamp, and a random report reference only when needed. Do not send raw prompt text, email, company, or IP address to analytics. Keep contact data in the separate leads table and public report data allowlisted. These events are a proposal; analytics is not configured and no event data has been collected.

## Direction-change threshold

After at least 100 valid workload starts, if fewer than 20% reach a valid report, review the form and input defaults before buying or adding traffic. After at least 100 valid reports, if fewer than 5% are saved/shared or users consistently report that price assumptions are confusing, prioritize trust and explanation over more acquisition. These are initial decision thresholds, not benchmarked industry rates; revise them only after observed funnel data and real customer conversations.

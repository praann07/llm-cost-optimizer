# MODELS

Record of which AI models contributed to which parts of the system, including their responsibilities and generated subsystems. Be honest — no model is listed as responsible for work it did not do.

## Model record (2026-12-16)

| Model | Provider | Generated subsystem | Responsibility | Honest caveats |
| --- | --- | --- | --- | --- |
| opencode / thinkingmachines/inkling-2-mini (this agent) | Anthropic-style via opencode | Plan MD, 15 operating-system files, repo bootstrap | Planning, file authorship, repo scaffolding, git push | Did NOT build code. No claims of shipped behavior. If you find a claim in this repo that drifts from reality, treat it as a bug, not a model flaw. |
| Workload intake — planned | Google AI Studio (Gemini 2.5 Flash class) | Plain-English intake | Turns workload prose into structured fields validated by zod | Free tier; output may be less consistent than paid Anthropic. The manual form always works. |
| Workload intake — planned (alt.) | Anthropic Haiku-class (if paid key) | Plain-English intake | Same as above, better structured-output consistency | Paid. Use only when a paid key is available. |

## What no model is responsible for

- Cost calculation, recommendations, lever math, quality tier assignment, pricing. All deterministic code.
- Customer conversations, build-log entries, hours, test results. Honest for the person doing the work, not the model.
- Submission, credentials, deployment approval. User actions.

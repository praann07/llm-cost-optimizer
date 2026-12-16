# Model Quality Tiers

These are coarse provider-family placements for deterministic eligibility
gating, not claims that two models produce equal results on every workload.
Each placement uses a provider model-selection document or model card and
labels the judgment involved. No benchmark scores are invented or implied.

## Tier definitions

- **Frontier:** eligible only when the workload says “must stay frontier.”
- **Mid:** eligible for “good enough” and “cheapest that works.”
- **Small:** eligible only for “cheapest that works.”

## Source-backed model placements

| Provider / model | Tier | Evidence | Placement basis and limitation |
| --- | --- | --- | --- |
| OpenAI GPT-6.3 Astra | Frontier | [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) | OpenAI recommends Astra for complex, multi-step work; provider guidance, not an independent benchmark. |
| OpenAI GPT-6.2 Sol | Mid | [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) | OpenAI recommends Sol for most tasks; placement is a judgment, not a guarantee of workload parity. |
| OpenAI GPT-6 Luna | Small | [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) | OpenAI describes Luna for small, repeatable tasks. |
| Anthropic Claude Opus 5.5 | Frontier | [Claude models overview](https://platform.claude.com/docs/en/models/overview) | Provider recommends Opus for most workloads and long-running agentic coding. |
| Anthropic Claude Sonnet 5.5 | Mid | [Claude models overview](https://platform.claude.com/docs/en/models/overview) | Provider positions Sonnet for a balance of speed and intelligence. |
| Anthropic Claude Haiku 5.5 | Small | [Claude models overview](https://platform.claude.com/docs/en/models/overview) | Provider positions Haiku for high-volume, latency-sensitive classification, extraction, and routing. |
| Google Gemini 4 Carbon | Frontier | [Gemini 4 Carbon model card](https://deepmind.google/models/model-cards/gemini-4-carbon/) | Provider describes frontier performance on long-horizon agentic work and complex engineering. |
| Google Gemini 4 Neon | Mid | [Gemini 4 Neon model card](https://deepmind.google/models/model-cards/gemini-4-neon/) | Provider positions Neon as balancing depth and efficiency for complex, frequent workflows. |
| Google Gemini 4 Hydrogen | Small | [Gemini 4 Hydrogen model card](https://deepmind.google/models/model-cards/gemini-4-hydrogen/) | Provider positions Hydrogen for fast everyday execution; the tier label is a cost/latency judgment. |
| Mistral Large 4 | Frontier | [Mistral model catalog](https://docs.mistral.ai/models/) | Provider describes Large 4 as its state-of-the-art general-purpose model. |
| Mistral Small 4 | Mid | [Mistral model catalog](https://docs.mistral.ai/models/) | Provider describes Small 4 as an efficient hybrid instruct/reasoning/coding model. |
| Ministral 3 3B | Small | [Ministral 3 3B model card](https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12) | Three-billion-parameter model; the small placement is a size/cost judgment. |
| DeepSeek V4 Pro (`deepseek-v4-pro`) | Frontier | [DeepSeek API models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) | Official direct-API model; no task-specific comparative benchmark is cited here. |
| DeepSeek Flash (`deepseek-flash`) | Mid | [DeepSeek API models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) | Official direct-API model; no task-specific comparative benchmark is cited here. |
| DeepSeek small tier | Unavailable | [DeepSeek API models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) | The current direct API lists two active model IDs, not three. Retired aliases are not counted as models, and no third tier is fabricated. |
| Fireworks Muse Spark Open | Frontier | [Fireworks model card](https://fireworks.ai/models/fireworks/muse-spark-open) | Model card identifies an open-weight reasoning model for coding and agentic work; frontier placement is a judgment. |
| Fireworks DeepSeek V4.1 Flash 1214 | Mid | [Fireworks model card](https://fireworks.ai/models/fireworks/deepseek-v4p1-flash-1214) | Hosted open-weight model; placement is a judgment, not an independent task score. |
| Fireworks NVIDIA Nemotron 3.5 Lightning 30B A3B | Small | [NVIDIA model overview](https://developer.nvidia.com/blog/nvidia-nemotron-3-5-lightning-delivers-fast-accurate-specialized-task-execution-for-long-running-agents/) | NVIDIA describes an open 30B model with 3B active parameters for high-volume, low-latency execution; small placement is a judgment. |

## Task-specific limits

The provider evidence above supports model-family intent and broad tier
placement. It does **not** establish equivalent quality for chat,
classification/extraction, summarisation, code generation, RAG/Q&A, and
agentic multi-step work. No same-task benchmark matrix across all six
providers has been verified, so those six task categories do not receive
independent performance guarantees. Cost comparisons may show tier-eligible
options, but copy must not claim “same quality” or treat a cheaper tier as a
validated substitute. Revisit placements when comparable task evaluations
are available.

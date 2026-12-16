# Pricing Sources

No model prices are used in application code yet. Do not add a price until it has been checked on an official provider page and its unit, model ID, context-length tier, cache rule, batch rule, and check date are recorded here. Prices that cannot be confirmed remain marked **unverified** and are excluded from calculations.

Use this format for every active price:

```text
## Provider
- <model ID and context-length band>: input $X / output $Y per 1M tokens — <official pricing URL> — checked YYYY-MM-DD
- Cached input: $X per 1M tokens; write/read/TTL/minimum rules — <official URL> — checked YYYY-MM-DD
- Batch: input $X / output $Y per 1M tokens; completion window — <official URL> — checked YYYY-MM-DD
```

## Providers to verify

- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Hosted open-weight models (provider to be selected after current official prices are checked)

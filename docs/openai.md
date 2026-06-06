# OpenAI Integration

The OpenAI client lives in `src/integrations/openai.js`.

Runtime key lookup:

- `OPENAI_API_KEY`
- `openai_api_key`

The app uses the Responses API endpoint:

```text
https://api.openai.com/v1/responses
```

The request asks for strict JSON output with a launch-kit schema. Tests validate:

- runtime key lookup,
- request model selection,
- JSON schema shape,
- common response output formats,
- deterministic fallback behavior.

The generated repository must never commit a real key.

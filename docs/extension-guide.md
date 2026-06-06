# Extension Guide

Good extension points:

- Add prompt templates to `data/prompt-library.json`.
- Add seeded product examples to `data/products.json`.
- Extend scoring in `src/domain/readiness.js`.
- Add new generated fields in `src/domain/launchKit.js`.
- Add frontend panels in `public/index.html` and `public/app.js`.
- Keep OpenAI request logic in `src/integrations/openai.js`.

Recommended workflow:

1. Add or update a domain test.
2. Implement deterministic domain behavior.
3. Wire an API route.
4. Add UI rendering.
5. Run tests, syntax checks, secret scan, and HTTP smoke checks.

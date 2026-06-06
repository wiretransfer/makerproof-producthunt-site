# Release Checklist

Before publishing this generated repo:

- `npm test` passes.
- `npm run check` passes.
- Homepage smoke check returns 200.
- `/api/health` returns `ok: true`.
- `/api/products` returns seeded products.
- `/api/analytics` returns portfolio metrics.
- `/api/readiness` returns readiness summary.
- `/api/products/:id/generate` works without an OpenAI key.
- Markdown export returns a launch packet.
- Secret scan finds no OpenAI-key-shaped strings.
- File count and line count exceed the previous benchmark.
- Product page first screen shows the actual launch workspace.
- Canvas visual renders launch readiness state.

## Final Pre-Publish Review

- Read the generated README from top to bottom.
- Open the homepage and confirm the product name is visible in the first viewport.
- Generate one fallback launch kit and inspect the maker story.
- Export one launch packet and check that Markdown is useful without editing.
- Confirm Product Hunt-friendly wording is specific, not generic.
- Confirm the OpenAI setup instructions do not ask users to paste keys into the browser.
- Confirm the repository description matches the shipped product.
- Confirm the public repo topics are relevant to launch, OpenAI, and product sites.
- Publish only after the repo feels like a release candidate.

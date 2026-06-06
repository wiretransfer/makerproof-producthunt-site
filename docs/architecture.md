# Architecture

UpvoteKit is built as a dependency-free Node app with an original Product Hunt-friendly launch surface.

- `src/server.js` creates the server and serves static assets.
- `src/routes/api.js` owns route wiring and request orchestration.
- `src/domain/*` contains product normalization, readiness scoring, launch kit generation, social copy, exports, SEO, analytics, and release gates.
- `src/storage/jsonStore.js` provides memory and JSON-file stores.
- `src/integrations/openai.js` owns the OpenAI Responses API integration.
- `public/*` renders the launch workspace without a frontend build step.

## Request Flow

1. Browser loads the launch workspace.
2. Client fetches products, prompts, analytics, and readiness summary.
3. Product edits are normalized by domain modules before persistence.
4. Launch kit generation uses OpenAI when a runtime key exists.
5. Without a key, deterministic fallback output is saved and returned.
6. Exports and readiness reports are derived from stored product data.

## Data Boundaries

Products store facts, positioning, proof, audience, assets, traction, launch date, customer signals, and saved launch kits. Generated output is stored as launch-kit artifacts rather than mixed into raw product facts.

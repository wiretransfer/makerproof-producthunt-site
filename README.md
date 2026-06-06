# MakerProof Product Hunt Site

A Product Hunt-ready maker launch site for turning proof, assets, screenshots, social copy, and launch operations into a complete submission packet.

UpvoteKit is a Product Hunt-friendly AI launch site and maker workspace. It helps a team turn product facts into a launch page, maker story, tagline options, social posts, proof points, screenshot checklist, readiness score, and a markdown launch kit.

## Highlights

- Product Hunt-style launch page experience with a real launch workspace on the first screen.
- Product Hunt submission packet with URL, tagline, topics, thumbnail spec, gallery plan, pricing/status, makers, first comment, and scheduling guidance.
- OpenAI Responses API integration using runtime `OPENAI_API_KEY` or `openai_api_key`.
- Deterministic fallback launch kits so the site is demoable without a key.
- Readiness scoring for positioning, proof, assets, audience, traction, and launch operations.
- Maker story, taglines, objection handling, social posts, checklist, and export generation.
- Visual launch board rendered with canvas, plus responsive static frontend.
- Dependency-free Node backend, JSON storage, docs, CI, and broad tests.

## Local Development

```powershell
npm test
npm run check
npm start
```

Open `http://localhost:3000`.

## OpenAI Runtime Setup

The app runs without a key. To enable live AI launch kit generation:

```powershell
$env:OPENAI_API_KEY = "your-runtime-key"
$env:OPENAI_MODEL = "gpt-5.5"
npm start
```

No real key belongs in this repository.

## API Surface

- `GET /api/health`
- `GET /api/products`
- `POST /api/products`
- `GET /api/products/:id`
- `PATCH /api/products/:id`
- `POST /api/products/:id/signals`
- `POST /api/products/:id/generate`
- `GET /api/products/:id/kit`
- `GET /api/products/:id/export`
- `GET /api/prompts`
- `GET /api/analytics`
- `GET /api/readiness`

## Release Bar

Before publishing a generated repo:

1. `npm test` passes.
2. `npm run check` passes.
3. Secret scan finds no OpenAI-key-shaped secrets.
4. HTTP smoke checks pass.
5. File and line count exceed the previous generated benchmark.

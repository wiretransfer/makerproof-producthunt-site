# API Reference

All endpoints return JSON except exports.

## Products

`GET /api/products` returns enriched products with readiness, launch schedule, and generated kit summary.

`POST /api/products` creates a normalized product.

`PATCH /api/products/:id` merges product fields and keeps existing signals and generated kits unless explicitly replaced.

`POST /api/products/:id/signals` appends a customer, traction, launch, or risk signal.

## Launch Generation

`POST /api/products/:id/generate` creates a launch kit. It uses OpenAI when a runtime key exists and deterministic fallback output otherwise.

`GET /api/products/:id/kit` returns the latest launch kit.

`GET /api/products/:id/export` returns a Markdown launch packet.

## Portfolio

`GET /api/analytics` returns launch portfolio metrics.

`GET /api/readiness` returns cross-product readiness summary.

`GET /api/prompts` returns reusable launch prompt templates.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { createServer } from "../src/server.js";
import { createMemoryStore } from "../src/storage/jsonStore.js";

const seedProducts = JSON.parse(await readFile(fileURLToPath(new URL("../data/products.json", import.meta.url)), "utf8"));
const seedPrompts = JSON.parse(await readFile(fileURLToPath(new URL("../data/prompt-library.json", import.meta.url)), "utf8"));

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, () => resolve(server.address().port));
  });
}

async function withServer(callback) {
  const store = createMemoryStore(seedProducts, seedPrompts);
  const publicDir = fileURLToPath(new URL("../public", import.meta.url));
  const server = await createServer({ store, publicDir, env: {} });
  const port = await listen(server);
  try {
    await callback(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}

test("health, products, prompts, analytics, and readiness endpoints return enriched data", async () => {
  await withServer(async (baseUrl) => {
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).service, "upvotekit");

    const products = await fetch(`${baseUrl}/api/products`);
    const productPayload = await products.json();
    assert.equal(productPayload.products.length, 2);
    assert.ok(productPayload.products[0].readiness.score > 0);
    assert.ok(productPayload.products[0].product_hunt_profile);
    assert.equal(productPayload.products[0].product_hunt_submission.thumbnail.dimensions, "240x240");
    assert.equal(productPayload.products[0].product_hunt_submission.gallery.recommended_dimensions, "1270x760");

    const prompts = await fetch(`${baseUrl}/api/prompts`);
    assert.equal((await prompts.json()).prompts.length, 6);

    const analytics = await fetch(`${baseUrl}/api/analytics`);
    assert.equal((await analytics.json()).analytics.product_count, 2);

    const readiness = await fetch(`${baseUrl}/api/readiness`);
    const readinessPayload = await readiness.json();
    assert.equal(readinessPayload.readiness.length, 2);
    assert.ok(readinessPayload.release_gate.checks.length > 0);
  });
});

test("product lifecycle supports create, patch, signal append, fallback generation, and export", async () => {
  await withServer(async (baseUrl) => {
    const createdResponse = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "LaunchProof",
        target_user: "makers",
        tagline: "Launch with proof.",
        pain: "Proof is scattered.",
        promise: "Create launch packets.",
        launch_page_url: "https://launchproof.example.com",
        product_hunt_topics: ["Productivity", "Marketing"],
        makers: ["@launchmaker"]
      })
    });
    assert.equal(createdResponse.status, 201);
    assert.equal((await createdResponse.json()).product.id, "launchproof");

    const patchResponse = await fetch(`${baseUrl}/api/products/launchproof`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ metrics: { waitlist: 300 }, channels: ["Product Hunt"] })
    });
    assert.equal(patchResponse.status, 200);
    assert.equal((await patchResponse.json()).product.metrics.waitlist, 300);

    const signalResponse = await fetch(`${baseUrl}/api/products/launchproof/signals`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Missing demo video", severity: 4, type: "asset" })
    });
    assert.equal(signalResponse.status, 201);
    assert.equal((await signalResponse.json()).product.signals.length, 1);

    const generateResponse = await fetch(`${baseUrl}/api/products/launchproof/generate`, { method: "POST" });
    const generated = await generateResponse.json();
    assert.equal(generateResponse.status, 200);
    assert.equal(generated.source, "fallback");
    assert.ok(generated.launch_kit.primary_tagline);

    const exportResponse = await fetch(`${baseUrl}/api/products/launchproof/export`);
    assert.equal(exportResponse.status, 200);
    assert.match(await exportResponse.text(), /# LaunchProof Launch Kit/);
  });
});

test("homepage serves the launch workspace shell", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /UpvoteKit/);
    assert.match(html, /launch-canvas/);
  });
});

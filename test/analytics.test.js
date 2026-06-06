import assert from "node:assert/strict";
import { test } from "node:test";
import { buildAnalytics, readinessSummary } from "../src/domain/analytics.js";
import { fallbackLaunchKit } from "../src/domain/launchKit.js";
import { normalizeProduct, saveLaunchKit } from "../src/domain/product.js";
import { buildReleaseGate } from "../src/domain/qualityGate.js";

const products = [
  saveLaunchKit(
    normalizeProduct({
      name: "SignalStory",
      target_user: "makers",
      tagline: "Turn proof into launch copy.",
      pain: "Proof is scattered.",
      promise: "Create a focused launch kit.",
      channels: ["Product Hunt", "newsletter"],
      metrics: { waitlist: 900, beta_users: 120, weekly_active_users: 300, retention_rate: 0.4 },
      assets: { logo: true, screenshots: true, demo_video: true, founder_video: true, press_kit: true, pricing_page: true },
      proof: [{ content: "Useful launch output.", strength: 4 }]
    }),
    fallbackLaunchKit(
      normalizeProduct({
        name: "SignalStory",
        target_user: "makers",
        tagline: "Turn proof into launch copy."
      })
    )
  ),
  normalizeProduct({
    name: "ClipDeck",
    target_user: "developer-tool teams",
    tagline: "Make product demo clips.",
    pain: "Feature demos are too long for launch channels.",
    promise: "Turn recordings into launch-ready clips.",
    channels: ["Product Hunt", "LinkedIn", "YouTube"],
    metrics: { waitlist: 820, beta_users: 140, weekly_active_users: 260, retention_rate: 0.38, revenue: 2100 },
    assets: { logo: true, screenshots: true, demo_video: true, founder_video: true, press_kit: true, pricing_page: true },
    proof: [{ content: "A beta team cut a six-minute demo into a 42-second launch clip.", strength: 4 }]
  })
];

test("analytics summarizes readiness, channels, and generated kits", () => {
  const analytics = buildAnalytics(products);
  assert.equal(analytics.product_count, 2);
  assert.equal(analytics.generated_kit_count, 1);
  assert.ok(analytics.top_channels.some((item) => item.channel === "Product Hunt"));
  assert.equal(analytics.cards.length, 4);
});

test("readiness summary sorts products by launch score", () => {
  const summary = readinessSummary(products);
  assert.ok(summary[0].readiness.score >= summary[1].readiness.score);
  assert.deepEqual(
    summary.map((item) => item.name).sort(),
    ["ClipDeck", "SignalStory"]
  );
});

test("release gate reports Product Hunt-friendly readiness checks", () => {
  const gate = buildReleaseGate(products, [{ title: "Prompt" }, { title: "Two" }, { title: "Three" }, { title: "Four" }, { title: "Five" }, { title: "Six" }]);
  assert.equal(gate.status, "ready");
  assert.equal(gate.checks.length, 6);
  assert.equal(gate.failed.length, 0);
});

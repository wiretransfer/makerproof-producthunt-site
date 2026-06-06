import assert from "node:assert/strict";
import { test } from "node:test";
import { buildAssetChecklist, missingAssets, screenshotPlan } from "../src/domain/assets.js";
import { fallbackLaunchKit, summarizeLaunchKit } from "../src/domain/launchKit.js";
import { buildProductHuntProfile, buildProductHuntSubmission, productHuntChecklist } from "../src/domain/productHunt.js";
import { addSignal, normalizeProduct, saveLaunchKit } from "../src/domain/product.js";
import { calculateReadiness } from "../src/domain/readiness.js";
import { recommendNextActions } from "../src/domain/recommendations.js";
import { buildLaunchSchedule } from "../src/domain/schedule.js";
import { buildSeoPreview } from "../src/domain/seo.js";
import { buildSocialPosts } from "../src/domain/social.js";

function fixture(overrides = {}) {
  return normalizeProduct({
    name: "ProofLaunch",
    tagline: "Turn proof into launch copy.",
    target_user: "solo makers",
    pain: "Launch proof is scattered across notes.",
    promise: "Create a launch kit from customer evidence.",
    launch_page_url: "https://prooflaunch.example.com",
    product_hunt_topics: ["Marketing", "Productivity", "Artificial Intelligence"],
    download_links: ["https://prooflaunch.example.com/signup"],
    makers: ["@proofmaker"],
    x_account: "https://x.com/prooflaunch",
    youtube_url: "https://www.youtube.com/watch?v=prooflaunch-demo",
    interactive_demo_url: "https://app.arcade.software/share/prooflaunch",
    promo: "PH20",
    availability_status: "available",
    launch_date: "2026-07-18",
    channels: ["Product Hunt", "newsletter", "maker community"],
    metrics: {
      waitlist: 900,
      beta_users: 130,
      weekly_active_users: 280,
      retention_rate: 0.4,
      revenue: 2600
    },
    assets: {
      logo: true,
      screenshots: true,
      demo_video: true,
      founder_video: false,
      press_kit: true,
      pricing_page: true
    },
    proof: [
      {
        type: "testimonial",
        source: "founder",
        content: "It made our launch story sharper.",
        strength: 5
      }
    ],
    signals: [],
    ...overrides
  });
}

test("normalizeProduct validates required fields and applies defaults", () => {
  assert.throws(() => normalizeProduct({ name: "Missing user" }), /Target user/);
  const product = normalizeProduct({ name: "Clean Launch", target_user: "makers" });
  assert.equal(product.id, "clean-launch");
  assert.equal(product.cta, "Join the launch");
  assert.equal(product.assets.logo, false);
  assert.equal(product.availability_status, "available");
});

test("readiness scoring returns dimensions, gate, grade, and blockers", () => {
  const ready = calculateReadiness(fixture());
  const risky = calculateReadiness(
    fixture({
      assets: { screenshots: false, demo_video: false, founder_video: false },
      signals: [{ title: "No screenshots", severity: 5, status: "open" }]
    })
  );
  assert.ok(ready.score >= 70);
  assert.ok(["ready", "watch"].includes(ready.gate));
  assert.equal(risky.gate, "watch");
  assert.ok(risky.blockers.includes("Close critical open launch risks."));
});

test("asset checklist, screenshot plan, and recommendations surface missing work", () => {
  const product = fixture();
  assert.equal(buildAssetChecklist(product).length, 6);
  assert.equal(missingAssets(product)[0].key, "founder_video");
  assert.equal(screenshotPlan(product).length, 4);
  assert.ok(recommendNextActions(product).some((item) => item.includes("founder video")));
});

test("fallbackLaunchKit creates Product Hunt-friendly output", () => {
  const kit = fallbackLaunchKit(fixture());
  assert.ok(kit.primary_tagline.length <= 72);
  assert.ok(kit.maker_story.includes("ProofLaunch"));
  assert.ok(kit.objection_responses.length >= 2);
  assert.ok(summarizeLaunchKit(kit).next_action_count >= 1);
});

test("Product Hunt profile, checklist, social posts, SEO, and schedule are derived", () => {
  const product = saveLaunchKit(fixture(), fallbackLaunchKit(fixture()));
  const profile = buildProductHuntProfile(product);
  const submission = buildProductHuntSubmission(product);
  const checklist = productHuntChecklist(product);
  const social = buildSocialPosts(product);
  const seo = buildSeoPreview(product);
  const schedule = buildLaunchSchedule(product);
  assert.equal(profile.product_name, "ProofLaunch");
  assert.equal(submission.thumbnail.dimensions, "240x240");
  assert.equal(submission.gallery.recommended_dimensions, "1270x760");
  assert.equal(submission.topics.length, 3);
  assert.ok(submission.first_comment.length > 80);
  assert.equal(checklist.length, 12);
  assert.equal(social.length, 4);
  assert.match(seo.title, /ProofLaunch/);
  assert.equal(schedule.length, 5);
});

test("signals can be appended and normalized", () => {
  const product = addSignal(fixture(), {
    title: "Demo video audio is rough",
    severity: 4,
    tags: ["demo", "assets"]
  });
  assert.equal(product.signals.length, 1);
  assert.equal(product.signals[0].status, "open");
  assert.equal(product.signals[0].tags[0], "demo");
});

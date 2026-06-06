import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLaunchKitInput, fallbackLaunchKit } from "../src/domain/launchKit.js";
import { normalizeProduct } from "../src/domain/product.js";
import { extractOutputText, generateLaunchKit, getOpenAIKey } from "../src/integrations/openai.js";

const product = normalizeProduct({
  name: "SignalStory",
  tagline: "Turn proof into launch copy.",
  target_user: "solo makers",
  pain: "Proof is scattered.",
  promise: "Create a launch kit from evidence.",
  channels: ["Product Hunt"]
});

test("buildLaunchKitInput compacts product facts for generation", () => {
  const input = buildLaunchKitInput(product);
  assert.equal(input.product.name, "SignalStory");
  assert.ok(input.requested_outputs.includes("maker_story"));
});

test("fallbackLaunchKit remains usable without a key", () => {
  const kit = fallbackLaunchKit(product);
  assert.ok(kit.primary_tagline);
  assert.ok(kit.next_actions.length > 0);
});

test("getOpenAIKey supports upper and lower case env names", () => {
  assert.equal(getOpenAIKey({ OPENAI_API_KEY: "upper" }), "upper");
  assert.equal(getOpenAIKey({ openai_api_key: "lower" }), "lower");
});

test("extractOutputText supports common Responses API shapes", () => {
  const jsonText = '{"ok":true}';
  assert.equal(extractOutputText({ output_text: jsonText }), jsonText);
  assert.equal(extractOutputText({ output: [{ content: [{ type: "output_text", text: jsonText }] }] }), jsonText);
});

test("generateLaunchKit sends a structured output request", async () => {
  const expected = {
    primary_tagline: "Launch with proof.",
    tagline_options: ["Launch with proof.", "Proof to launch.", "Evidence into copy."],
    short_description: "SignalStory turns proof into launch copy.",
    maker_story: "Built for makers who need defensible launch copy.",
    launch_post: "Launching SignalStory today.",
    founder_comment: "I built this after seeing launch proof scattered everywhere.",
    proof_bullets: ["Beta users exported copy."],
    objection_responses: [{ objection: "Why now?", response: "Makers need proof-driven launch copy." }],
    screenshot_checklist: ["Before state", "Core workflow", "Proof", "CTA"],
    launch_day_schedule: ["Launch", "Reply", "Share", "Collect feedback"],
    risks: ["Missing founder video"],
    next_actions: ["Record founder video", "Finalize screenshots", "Recruit supporters"]
  };
  let captured;
  const kit = await generateLaunchKit(product, {
    env: { openai_api_key: "test-key", OPENAI_MODEL: "gpt-5.5" },
    fetchImpl: async (_url, request) => {
      captured = JSON.parse(request.body);
      return { ok: true, json: async () => ({ output_text: JSON.stringify(expected) }) };
    }
  });
  assert.equal(captured.model, "gpt-5.5");
  assert.equal(captured.text.format.type, "json_schema");
  assert.equal(captured.text.format.strict, true);
  assert.deepEqual(kit, expected);
});

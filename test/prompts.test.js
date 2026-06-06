import assert from "node:assert/strict";
import { test } from "node:test";
import { groupPrompts, normalizePrompt } from "../src/domain/prompts.js";

test("prompt library normalizes and groups launch prompts", () => {
  assert.throws(() => normalizePrompt({ template: "missing title" }), /title/);
  const grouped = groupPrompts([
    { group: "Launch", title: "Copy", template: "Write copy" },
    { group: "Assets", title: "Screenshots", template: "Plan shots" }
  ]);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].group, "Assets");
});

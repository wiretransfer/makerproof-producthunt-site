import assert from "node:assert/strict";
import { test } from "node:test";
import { productToMarkdown } from "../src/domain/export.js";
import { fallbackLaunchKit } from "../src/domain/launchKit.js";
import { normalizeProduct, saveLaunchKit } from "../src/domain/product.js";

test("productToMarkdown exports a complete launch packet", () => {
  const base = normalizeProduct({
    name: "ExportKit",
    target_user: "makers",
    tagline: "Export launch packets.",
    pain: "Launch docs are scattered.",
    promise: "Create a markdown launch packet.",
    launch_page_url: "https://exportkit.example.com",
    product_hunt_topics: ["Productivity", "Marketing"],
    makers: ["@exportmaker"],
    proof: [{ content: "Saved a launch day.", strength: 4 }]
  });
  const markdown = productToMarkdown(saveLaunchKit(base, fallbackLaunchKit(base)));
  assert.match(markdown, /# ExportKit Launch Kit/);
  assert.match(markdown, /## Product Hunt Submission/);
  assert.match(markdown, /Gallery: 2\+ images at 1270x760/);
  assert.match(markdown, /Makers: @exportmaker/);
  assert.match(markdown, /## First Comment/);
  assert.match(markdown, /## Gallery Plan/);
  assert.match(markdown, /## Maker Story/);
  assert.match(markdown, /## Social Posts/);
  assert.match(markdown, /## Checklist/);
});

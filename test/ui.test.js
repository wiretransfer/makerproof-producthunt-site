import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("browser shell contains Product Hunt-friendly workspace regions", async () => {
  const html = await readFile("public/index.html", "utf8");
  const app = await readFile("public/app.js", "utf8");
  const visual = await readFile("public/visual.js", "utf8");
  const css = await readFile("public/styles.css", "utf8");
  assert.match(html, /launch-canvas/);
  assert.match(html, /Generate Kit/);
  assert.match(html, /Product Hunt Submission/);
  assert.match(html, /ph-submission/);
  assert.match(html, /Social Posts/);
  assert.match(app, /api\("\/api\/products"\)/);
  assert.match(app, /product_hunt_submission/);
  assert.match(visual, /drawLaunchBoard/);
  assert.match(css, /hero-workspace/);
  assert.match(css, /submission-grid/);
});

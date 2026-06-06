import { drawLaunchBoard } from "./visual.js";
import { escapeHtml, lines } from "./markdown.js";

const state = {
  products: [],
  prompts: [],
  analytics: null,
  selectedId: null
};

const el = {
  productSelect: document.querySelector("#product-select"),
  generateButton: document.querySelector("#generate-button"),
  exportButton: document.querySelector("#export-button"),
  productName: document.querySelector("#product-name"),
  tagline: document.querySelector("#tagline"),
  primaryCta: document.querySelector("#primary-cta"),
  readinessPill: document.querySelector("#readiness-pill"),
  canvas: document.querySelector("#launch-canvas"),
  metrics: document.querySelector("#metrics"),
  launchKit: document.querySelector("#launch-kit"),
  kitSource: document.querySelector("#kit-source"),
  phStatus: document.querySelector("#ph-status"),
  phSubmission: document.querySelector("#ph-submission"),
  readinessScore: document.querySelector("#readiness-score"),
  dimensionGrid: document.querySelector("#dimension-grid"),
  blockers: document.querySelector("#blockers"),
  socialPosts: document.querySelector("#social-posts"),
  socialCount: document.querySelector("#social-count"),
  assets: document.querySelector("#assets"),
  assetCount: document.querySelector("#asset-count"),
  schedule: document.querySelector("#schedule"),
  prompts: document.querySelector("#prompts"),
  promptCount: document.querySelector("#prompt-count"),
  signalForm: document.querySelector("#signal-form"),
  signalProduct: document.querySelector("#signal-product"),
  exportDialog: document.querySelector("#export-dialog"),
  exportOutput: document.querySelector("#export-output")
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers ?? {})
    }
  });
  if (options.raw) return response.text();
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error?.message ?? `Request failed with ${response.status}`);
  return payload;
}

function selectedProduct() {
  return state.products.find((product) => product.id === state.selectedId) ?? state.products[0] ?? null;
}

function card(label, value, tone = "") {
  return `<article class="metric ${tone}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`;
}

function small(title, body, meta = "") {
  return `<div class="small-card"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p>${meta ? `<span class="card-meta">${escapeHtml(meta)}</span>` : ""}</div>`;
}

function renderProductOptions() {
  el.productSelect.innerHTML = state.products
    .map((product) => `<option value="${escapeHtml(product.id)}" ${product.id === state.selectedId ? "selected" : ""}>${escapeHtml(product.name)}</option>`)
    .join("");
}

function renderHero(product) {
  el.productName.textContent = product.name;
  el.tagline.textContent = product.launch_kit?.primary_tagline ?? product.tagline;
  el.primaryCta.textContent = product.cta;
  el.readinessPill.textContent = `${product.readiness.score} ${product.readiness.grade} - ${product.readiness.gate}`;
  drawLaunchBoard(el.canvas, product);
}

function renderMetrics(product) {
  el.metrics.innerHTML = [
    card("Waitlist", product.metrics.waitlist),
    card("Beta users", product.metrics.beta_users),
    card("WAU", product.metrics.weekly_active_users),
    card("Revenue", `$${product.metrics.revenue}`)
  ].join("");
}

function renderLaunchKit(product) {
  const kit = product.launch_kit;
  if (!kit) {
    el.launchKit.innerHTML = small("No kit generated yet", "Use Generate Kit to create launch copy with OpenAI or deterministic fallback.");
    return;
  }
  el.launchKit.innerHTML = [
    small("Primary tagline", kit.primary_tagline),
    small("Maker story", kit.maker_story),
    small("Founder comment", kit.founder_comment),
    `<div class="small-card"><strong>Next actions</strong><ul>${lines(kit.next_actions ?? [])}</ul></div>`
  ].join("");
}

function renderSubmission(product) {
  const submission = product.product_hunt_submission;
  el.phStatus.textContent = submission.schedule.action;
  el.phSubmission.innerHTML = [
    small("Product URL", submission.url || "Add direct product page URL"),
    small("Tagline", submission.tagline, `${submission.tagline.length}/72`),
    small("Description", submission.description, `${submission.description.length}/260`),
    small("Topics", submission.topics.join(", ")),
    small("Thumbnail", submission.thumbnail.dimensions, submission.thumbnail.ready ? "Ready" : "Missing"),
    small(
      "Gallery",
      `${submission.gallery.minimum_images}+ images at ${submission.gallery.recommended_dimensions}`,
      submission.gallery.ready ? "Ready" : "Missing"
    ),
    small("Pricing", submission.pricing_tag, submission.availability_status),
    small("Makers", submission.makers.join(", ") || "Add makers"),
    small("First comment", submission.first_comment, `${submission.first_comment.length}/700`),
    small("Schedule", `${submission.schedule.launch_date || "Draft"} - ${submission.schedule.launch_time}`)
  ].join("");
}

function renderReadiness(product) {
  el.readinessScore.textContent = `${product.readiness.score}/100`;
  el.dimensionGrid.innerHTML = Object.entries(product.readiness.dimensions)
    .map(([label, value]) => `<div class="dimension"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`)
    .join("");
  const blockers = product.readiness.blockers.length ? product.readiness.blockers : ["No major blockers detected."];
  el.blockers.innerHTML = blockers.map((blocker) => small("Readiness note", blocker)).join("");
}

function renderSocial(product) {
  el.socialCount.textContent = `${product.social_posts.length}`;
  el.socialPosts.innerHTML = product.social_posts
    .map((post) => `<div class="post-card"><strong>${escapeHtml(post.channel)}</strong><p>${escapeHtml(post.content)}</p></div>`)
    .join("");
}

function renderAssets(product) {
  const missing = product.asset_checklist.filter((item) => !item.done).length;
  el.assetCount.textContent = `${missing} missing`;
  el.assets.innerHTML = product.asset_checklist
    .map((item) => `<div class="check-item"><span class="check-dot ${item.done ? "done" : "todo"}"></span>${escapeHtml(item.label)}</div>`)
    .join("");
  el.schedule.innerHTML = product.schedule.map((item) => small(item.label, item.due, item.owner)).join("");
}

function renderPrompts() {
  el.promptCount.textContent = `${state.prompts.length}`;
  el.prompts.innerHTML = state.prompts
    .map((prompt) => `<div class="prompt-card"><strong>${escapeHtml(prompt.title)}</strong><span class="card-meta">${escapeHtml(prompt.group)}</span><p>${escapeHtml(prompt.description)}</p></div>`)
    .join("");
}

function render() {
  const product = selectedProduct();
  if (!product) return;
  renderProductOptions();
  renderHero(product);
  renderMetrics(product);
  renderLaunchKit(product);
  renderSubmission(product);
  renderReadiness(product);
  renderSocial(product);
  renderAssets(product);
  renderPrompts();
  el.signalProduct.textContent = product.name;
}

async function refresh() {
  const [productPayload, promptPayload, analyticsPayload] = await Promise.all([
    api("/api/products"),
    api("/api/prompts"),
    api("/api/analytics")
  ]);
  state.products = productPayload.products;
  state.prompts = promptPayload.prompts;
  state.analytics = analyticsPayload.analytics;
  state.selectedId = state.selectedId ?? state.products[0]?.id ?? null;
  render();
}

el.productSelect.addEventListener("change", () => {
  state.selectedId = el.productSelect.value;
  render();
});

el.generateButton.addEventListener("click", async () => {
  const product = selectedProduct();
  el.kitSource.textContent = "Generating";
  const payload = await api(`/api/products/${product.id}/generate`, { method: "POST" });
  el.kitSource.textContent = payload.source;
  state.selectedId = payload.product.id;
  await refresh();
});

el.exportButton.addEventListener("click", async () => {
  const product = selectedProduct();
  el.exportOutput.value = await api(`/api/products/${product.id}/export`, { raw: true });
  el.exportDialog.showModal();
});

el.signalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const product = selectedProduct();
  const form = new FormData(el.signalForm);
  await api(`/api/products/${product.id}/signals`, {
    method: "POST",
    body: JSON.stringify({
      title: form.get("title"),
      type: form.get("type"),
      severity: Number(form.get("severity")),
      status: "open",
      tags: [form.get("type")]
    })
  });
  el.signalForm.reset();
  await refresh();
});

window.addEventListener("resize", () => {
  const product = selectedProduct();
  if (product) drawLaunchBoard(el.canvas, product);
});

await refresh();

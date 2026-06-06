import { buildAnalytics, readinessSummary } from "../domain/analytics.js";
import { buildAssetChecklist, screenshotPlan } from "../domain/assets.js";
import { productToMarkdown } from "../domain/export.js";
import { fallbackLaunchKit, summarizeLaunchKit } from "../domain/launchKit.js";
import { buildProductHuntProfile, buildProductHuntSubmission, productHuntChecklist } from "../domain/productHunt.js";
import { addSignal, mergeProduct, normalizeProduct, saveLaunchKit } from "../domain/product.js";
import { groupPrompts } from "../domain/prompts.js";
import { buildReleaseGate } from "../domain/qualityGate.js";
import { calculateReadiness } from "../domain/readiness.js";
import { recommendNextActions } from "../domain/recommendations.js";
import { buildLaunchSchedule } from "../domain/schedule.js";
import { buildSeoPreview } from "../domain/seo.js";
import { buildSocialPosts } from "../domain/social.js";
import { createRouter } from "../http/router.js";
import { readJson, sendError, sendJson, sendText } from "../http/responses.js";
import { generateLaunchKit } from "../integrations/openai.js";

function requireProduct(product, id) {
  if (!product) {
    const error = new Error(`Product not found: ${id}`);
    error.status = 404;
    throw error;
  }
  return product;
}

function enrichProduct(product) {
  return {
    ...product,
    readiness: calculateReadiness(product),
    launch_kit_summary: summarizeLaunchKit(product.launch_kit),
    product_hunt_profile: buildProductHuntProfile(product),
    product_hunt_submission: buildProductHuntSubmission(product),
    product_hunt_checklist: productHuntChecklist(product),
    asset_checklist: buildAssetChecklist(product),
    screenshot_plan: screenshotPlan(product),
    social_posts: buildSocialPosts(product),
    schedule: buildLaunchSchedule(product),
    seo: buildSeoPreview(product),
    next_actions: recommendNextActions(product)
  };
}

export function createApiRouter({ store, env = process.env, fetchImpl = fetch }) {
  const router = createRouter();

  router.get("/api/health", async ({ response }) => {
    sendJson(response, 200, { ok: true, service: "upvotekit", time: new Date().toISOString() });
  });

  router.get("/api/products", async ({ response }) => {
    const products = await store.listProducts();
    sendJson(response, 200, { products: products.map(enrichProduct) });
  });

  router.post("/api/products", async ({ request, response }) => {
    const product = await store.saveProduct(normalizeProduct(await readJson(request)));
    sendJson(response, 201, { product: enrichProduct(product) });
  });

  router.get("/api/products/:id", async ({ params, response }) => {
    const product = requireProduct(await store.getProduct(params.id), params.id);
    sendJson(response, 200, { product: enrichProduct(product) });
  });

  router.patch("/api/products/:id", async ({ params, request, response }) => {
    const existing = requireProduct(await store.getProduct(params.id), params.id);
    const product = await store.saveProduct(mergeProduct(existing, await readJson(request)));
    sendJson(response, 200, { product: enrichProduct(product) });
  });

  router.post("/api/products/:id/signals", async ({ params, request, response }) => {
    const existing = requireProduct(await store.getProduct(params.id), params.id);
    const product = await store.saveProduct(addSignal(existing, await readJson(request)));
    sendJson(response, 201, { product: enrichProduct(product) });
  });

  router.post("/api/products/:id/generate", async ({ params, response }) => {
    const existing = requireProduct(await store.getProduct(params.id), params.id);
    let source = "openai";
    let kit;
    try {
      kit = await generateLaunchKit(existing, { env, fetchImpl });
    } catch (error) {
      if (!String(error.message).includes("OPENAI_API_KEY")) {
        throw error;
      }
      source = "fallback";
      kit = fallbackLaunchKit(existing);
    }
    const product = await store.saveProduct(saveLaunchKit(existing, kit));
    sendJson(response, 200, { product: enrichProduct(product), launch_kit: product.launch_kit, source });
  });

  router.get("/api/products/:id/kit", async ({ params, response }) => {
    const product = requireProduct(await store.getProduct(params.id), params.id);
    sendJson(response, 200, { launch_kit: product.launch_kit ?? fallbackLaunchKit(product) });
  });

  router.get("/api/products/:id/export", async ({ params, response }) => {
    const product = requireProduct(await store.getProduct(params.id), params.id);
    sendText(response, 200, productToMarkdown(product), "text/markdown; charset=utf-8");
  });

  router.get("/api/prompts", async ({ response }) => {
    const prompts = await store.listPrompts();
    sendJson(response, 200, { prompts, groups: groupPrompts(prompts) });
  });

  router.get("/api/analytics", async ({ response }) => {
    const products = await store.listProducts();
    sendJson(response, 200, { analytics: buildAnalytics(products) });
  });

  router.get("/api/readiness", async ({ response }) => {
    const products = await store.listProducts();
    const prompts = await store.listPrompts();
    sendJson(response, 200, {
      readiness: readinessSummary(products),
      release_gate: buildReleaseGate(products, prompts)
    });
  });

  return {
    async handle(request, response) {
      try {
        const handled = await router.handle(request, response);
        if (!handled) return false;
        return true;
      } catch (error) {
        sendError(response, error.status ?? 400, error.message);
        return true;
      }
    },
    routes: router.routes
  };
}

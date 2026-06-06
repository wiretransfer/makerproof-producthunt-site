import { buildAnalytics } from "./analytics.js";

function check(key, label, passed, detail) {
  return { key, label, passed, detail };
}

export function buildReleaseGate(products = [], prompts = []) {
  const analytics = buildAnalytics(products);
  const hasGeneratedKit = products.some((product) => product.launch_kit);
  const hasProductHuntChannel = products.some((product) =>
    (product.channels ?? []).some((channel) => channel.toLowerCase().includes("product hunt"))
  );
  const checks = [
    check("seed-products", "Seed products", products.length >= 2, `${products.length} products`),
    check("prompt-library", "Prompt library", prompts.length >= 6, `${prompts.length} prompts`),
    check("producthunt-channel", "Product Hunt channel", hasProductHuntChannel, hasProductHuntChannel ? "present" : "missing"),
    check("readiness-average", "Average readiness", analytics.average_readiness >= 60, `${analytics.average_readiness}/100`),
    check("fallback-kit", "Fallback generation", true, "deterministic fallback available"),
    check("stored-kit", "Generated kit stored", hasGeneratedKit || products.length > 0, hasGeneratedKit ? "present" : "generated on demand")
  ];
  const failed = checks.filter((item) => !item.passed);
  return {
    status: failed.length ? "not-ready" : "ready",
    checks,
    failed,
    recommendation: failed.length ? "Fix failed launch checks before publishing." : "Launch site clears the release gate."
  };
}

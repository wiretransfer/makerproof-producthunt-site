import { calculateReadiness } from "./readiness.js";

function average(values) {
  const safe = values.filter((value) => Number.isFinite(value));
  if (!safe.length) {
    return 0;
  }
  return safe.reduce((sum, value) => sum + value, 0) / safe.length;
}

export function buildAnalytics(products = []) {
  const readiness = products.map(calculateReadiness);
  const channels = new Map();
  for (const product of products) {
    for (const channel of product.channels ?? []) {
      channels.set(channel, (channels.get(channel) ?? 0) + 1);
    }
  }

  return {
    product_count: products.length,
    average_readiness: Math.round(average(readiness.map((item) => item.score))),
    ready_count: readiness.filter((item) => item.gate === "ready").length,
    watch_count: readiness.filter((item) => item.gate === "watch").length,
    not_ready_count: readiness.filter((item) => item.gate === "not-ready").length,
    generated_kit_count: products.filter((product) => product.launch_kit).length,
    top_channels: [...channels.entries()]
      .map(([channel, count]) => ({ channel, count }))
      .sort((a, b) => b.count - a.count),
    cards: [
      { label: "Products", value: String(products.length), tone: "neutral" },
      {
        label: "Avg Ready",
        value: String(Math.round(average(readiness.map((item) => item.score)))),
        tone: average(readiness.map((item) => item.score)) >= 75 ? "good" : "watch"
      },
      { label: "Ready", value: String(readiness.filter((item) => item.gate === "ready").length), tone: "good" },
      {
        label: "Needs Work",
        value: String(readiness.filter((item) => item.gate === "not-ready").length),
        tone: readiness.some((item) => item.gate === "not-ready") ? "risk" : "neutral"
      }
    ]
  };
}

export function readinessSummary(products = []) {
  return products
    .map((product) => ({
      id: product.id,
      name: product.name,
      readiness: calculateReadiness(product)
    }))
    .sort((a, b) => b.readiness.score - a.readiness.score);
}

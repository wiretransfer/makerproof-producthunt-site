import { createId, slugify } from "./ids.js";

const SIGNAL_STATUSES = new Set(["open", "triaged", "closed"]);

const DEFAULT_METRICS = {
  waitlist: 0,
  beta_users: 0,
  weekly_active_users: 0,
  retention_rate: 0,
  revenue: 0
};

const DEFAULT_ASSETS = {
  logo: false,
  screenshots: false,
  demo_video: false,
  founder_video: false,
  press_kit: false,
  pricing_page: false
};

function asText(value, fallback = "") {
  return String(value ?? fallback).trim();
}

function asNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function tags(values = []) {
  if (!Array.isArray(values)) {
    return [];
  }
  return [...new Set(values.map((value) => asText(value).toLowerCase()).filter(Boolean))];
}

function listValues(values = []) {
  if (!Array.isArray(values)) {
    return [];
  }
  const seen = new Set();
  const list = [];
  for (const value of values) {
    const text = asText(value);
    const key = text.toLowerCase();
    if (text && !seen.has(key)) {
      seen.add(key);
      list.push(text);
    }
  }
  return list;
}

export function normalizeProof(proof = {}) {
  const content = asText(proof.content);
  if (!content) {
    throw new Error("Proof content is required.");
  }
  return {
    type: asText(proof.type, "proof").toLowerCase(),
    source: asText(proof.source, "manual"),
    content,
    strength: clamp(Math.round(asNumber(proof.strength, 3)), 1, 5)
  };
}

export function normalizeSignal(signal = {}) {
  const title = asText(signal.title);
  if (!title) {
    throw new Error("Signal title is required.");
  }
  const status = asText(signal.status, "open").toLowerCase();
  return {
    id: asText(signal.id, createId("sig", title)),
    type: asText(signal.type, "launch").toLowerCase(),
    title,
    severity: clamp(Math.round(asNumber(signal.severity, 3)), 1, 5),
    status: SIGNAL_STATUSES.has(status) ? status : "open",
    customer_count: clamp(Math.round(asNumber(signal.customer_count, 0)), 0, 100000),
    tags: tags(signal.tags)
  };
}

export function normalizeProduct(product = {}) {
  const name = asText(product.name);
  if (!name) {
    throw new Error("Product name is required.");
  }
  const targetUser = asText(product.target_user);
  if (!targetUser) {
    throw new Error("Target user is required.");
  }

  return {
    id: asText(product.id, slugify(name)),
    name,
    tagline: asText(product.tagline),
    category: asText(product.category, "Productivity"),
    target_user: targetUser,
    pain: asText(product.pain),
    promise: asText(product.promise),
    launch_page_url: asText(product.launch_page_url),
    product_hunt_topics: listValues(product.product_hunt_topics),
    download_links: listValues(product.download_links),
    makers: listValues(product.makers),
    x_account: asText(product.x_account),
    youtube_url: asText(product.youtube_url),
    interactive_demo_url: asText(product.interactive_demo_url),
    promo: asText(product.promo),
    availability_status: asText(product.availability_status, "available"),
    launch_date: asText(product.launch_date),
    cta: asText(product.cta, "Join the launch"),
    pricing: asText(product.pricing, "Pricing not announced"),
    channels: listValues(product.channels),
    metrics: {
      ...DEFAULT_METRICS,
      ...(product.metrics ?? {})
    },
    assets: {
      ...DEFAULT_ASSETS,
      ...(product.assets ?? {})
    },
    proof: Array.isArray(product.proof) ? product.proof.map(normalizeProof) : [],
    signals: Array.isArray(product.signals) ? product.signals.map(normalizeSignal) : [],
    launch_kit: product.launch_kit ?? null,
    created_at: asText(product.created_at, new Date().toISOString()),
    updated_at: asText(product.updated_at, new Date().toISOString())
  };
}

export function mergeProduct(existing, patch = {}) {
  return normalizeProduct({
    ...existing,
    ...patch,
    metrics: { ...(existing.metrics ?? {}), ...(patch.metrics ?? {}) },
    assets: { ...(existing.assets ?? {}), ...(patch.assets ?? {}) },
    channels: patch.channels ?? existing.channels,
    product_hunt_topics: patch.product_hunt_topics ?? existing.product_hunt_topics,
    download_links: patch.download_links ?? existing.download_links,
    makers: patch.makers ?? existing.makers,
    proof: patch.proof ?? existing.proof,
    signals: patch.signals ?? existing.signals,
    launch_kit: patch.launch_kit === undefined ? existing.launch_kit : patch.launch_kit,
    updated_at: new Date().toISOString()
  });
}

export function addSignal(product, signal) {
  return normalizeProduct({
    ...product,
    signals: [...(product.signals ?? []), normalizeSignal(signal)],
    updated_at: new Date().toISOString()
  });
}

export function saveLaunchKit(product, launchKit) {
  return normalizeProduct({
    ...product,
    launch_kit: {
      ...launchKit,
      generated_at: launchKit.generated_at ?? new Date().toISOString()
    },
    updated_at: new Date().toISOString()
  });
}

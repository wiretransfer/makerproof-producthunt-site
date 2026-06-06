import { missingAssets, screenshotPlan } from "./assets.js";
import { calculateReadiness } from "./readiness.js";

export const PRODUCT_HUNT_SPECS = {
  thumbnail: {
    dimensions: "240x240",
    guidance: "Use a square product logo or app icon. Animated GIFs should stay under 3MB and avoid flashing or unreadable text."
  },
  gallery: {
    dimensions: "1270x760",
    minimum_images: 2,
    guidance: "Use at least two product images. Show the workflow, result, proof, and call to action."
  },
  launch_time: "12:01 AM PST",
  demo_providers: ["Arcade", "Storylane", "ScreenSpace", "Hexus", "Supademo", "Layerpath"]
};

function short(value, limit) {
  return String(value ?? "").trim().slice(0, limit);
}

function compact(values = []) {
  return [...new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))];
}

function defaultTopics(product) {
  return compact([product.category, "Productivity", "Marketing"].filter(Boolean)).slice(0, 3);
}

function inferPricingTag(pricing = "") {
  const text = pricing.toLowerCase();
  if (text.includes("free") && (text.includes("paid") || text.includes("trial") || text.includes("plan"))) {
    return "paid with free trial or plan";
  }
  if (text.includes("free")) {
    return "free";
  }
  if (text.includes("$") || text.includes("paid") || text.includes("month")) {
    return "paid";
  }
  return "pricing not announced";
}

function draftAction(product, readiness) {
  if (readiness.gate === "ready") {
    return "Schedule launch";
  }
  return product.launch_date ? "Create draft, then schedule after blockers clear" : "Create draft";
}

export function buildProductHuntSubmission(product, launchKit = product.launch_kit) {
  const readiness = calculateReadiness(product);
  const screenshots = screenshotPlan(product);
  const tagline = short(launchKit?.primary_tagline || product.tagline, 72);
  const description = short(launchKit?.short_description || `${product.promise} Built for ${product.target_user}.`, 260);
  const firstComment = short(
    launchKit?.founder_comment ||
      `Hey everyone, I built ${product.name} for ${product.target_user}. The product focuses on ${product.promise}. I would love feedback on the positioning, workflow, and proof.`,
    700
  );
  const topics = compact(product.product_hunt_topics?.length ? product.product_hunt_topics : defaultTopics(product));
  const gallery = screenshots.map((item, index) => ({
    slot: index + 1,
    title: item.title,
    description: item.description,
    dimensions: PRODUCT_HUNT_SPECS.gallery.dimensions
  }));

  return {
    url: product.launch_page_url,
    name: product.name,
    tagline,
    topics,
    download_links: product.download_links ?? [],
    thumbnail: {
      ready: Boolean(product.assets?.logo),
      dimensions: PRODUCT_HUNT_SPECS.thumbnail.dimensions,
      guidance: PRODUCT_HUNT_SPECS.thumbnail.guidance
    },
    pricing_tag: inferPricingTag(product.pricing),
    availability_status: product.availability_status,
    gallery: {
      ready: Boolean(product.assets?.screenshots) && gallery.length >= PRODUCT_HUNT_SPECS.gallery.minimum_images,
      recommended_dimensions: PRODUCT_HUNT_SPECS.gallery.dimensions,
      minimum_images: PRODUCT_HUNT_SPECS.gallery.minimum_images,
      images: gallery,
      guidance: PRODUCT_HUNT_SPECS.gallery.guidance
    },
    youtube_video: product.youtube_url,
    interactive_demo_url: product.interactive_demo_url,
    interactive_demo_providers: PRODUCT_HUNT_SPECS.demo_providers,
    description,
    promo: product.promo,
    makers: product.makers ?? [],
    x_account: product.x_account,
    first_comment: firstComment,
    schedule: {
      launch_date: product.launch_date,
      launch_time: PRODUCT_HUNT_SPECS.launch_time,
      action: draftAction(product, readiness),
      note: "Create a draft if the launch is not ready; schedule after assets, profile, and critical blockers are clear."
    },
    readiness,
    missing_assets: missingAssets(product),
    moderation_risks: readiness.blockers,
    compliance_notes: [
      "Post from a personal Product Hunt account, not a company account.",
      "Use a direct product page URL as the primary link.",
      "Do not incentivize upvotes or use generic automated comments."
    ]
  };
}

export function buildProductHuntProfile(product, launchKit = product.launch_kit) {
  const submission = buildProductHuntSubmission(product, launchKit);
  return {
    product_name: submission.name,
    tagline: submission.tagline,
    description: submission.description,
    maker_comment: submission.first_comment,
    category: product.category,
    call_to_action: product.cta,
    readiness: submission.readiness,
    missing_assets: submission.missing_assets,
    screenshot_plan: submission.gallery.images,
    submission
  };
}

export function productHuntChecklist(product) {
  const submission = buildProductHuntSubmission(product);
  return [
    { label: "Direct product URL is set", done: Boolean(submission.url) },
    { label: "Product name is clear", done: Boolean(submission.name) },
    { label: "Tagline is under 72 characters", done: Boolean(submission.tagline && submission.tagline.length <= 72) },
    { label: "Description is under 260 characters", done: Boolean(submission.description && submission.description.length <= 260) },
    { label: "One to three strong topics are selected", done: submission.topics.length >= 1 && submission.topics.length <= 3 },
    { label: "Square thumbnail/logo is ready", done: submission.thumbnail.ready },
    { label: "Gallery has two or more planned images", done: submission.gallery.ready },
    { label: "Pricing and availability are explicit", done: Boolean(submission.pricing_tag && submission.availability_status) },
    { label: "Maker usernames are prepared", done: submission.makers.length > 0 },
    { label: "First maker comment is ready", done: submission.first_comment.length > 80 },
    { label: "No critical readiness blockers", done: submission.readiness.blockers.length === 0 },
    { label: "Launch CTA is set", done: Boolean(product.cta) }
  ];
}

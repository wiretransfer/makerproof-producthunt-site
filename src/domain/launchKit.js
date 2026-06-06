import { buildAssetChecklist, screenshotPlan } from "./assets.js";
import { buildLaunchSchedule } from "./schedule.js";
import { buildSocialPosts } from "./social.js";

function short(value, limit) {
  return String(value ?? "").trim().slice(0, limit);
}

export function buildLaunchKitInput(product) {
  return {
    product: {
      name: product.name,
      tagline: product.tagline,
      category: product.category,
      target_user: product.target_user,
      pain: product.pain,
      promise: product.promise,
      cta: product.cta,
      pricing: product.pricing,
      channels: product.channels,
      metrics: product.metrics,
      assets: product.assets,
      proof: product.proof,
      signals: product.signals
    },
    requested_outputs: [
      "primary_tagline",
      "tagline_options",
      "short_description",
      "maker_story",
      "launch_post",
      "founder_comment",
      "proof_bullets",
      "objection_responses",
      "screenshot_checklist",
      "launch_day_schedule",
      "risks",
      "next_actions"
    ]
  };
}

export function fallbackLaunchKit(product) {
  const proofBullets = (product.proof ?? []).map((proof) => proof.content).slice(0, 4);
  const socialPosts = buildSocialPosts(product, null);
  return {
    primary_tagline: short(product.tagline || `${product.name} for ${product.target_user}`, 72),
    tagline_options: [
      short(product.tagline || `${product.name} for ${product.target_user}`, 72),
      short(`Launch faster with ${product.name}`, 72),
      short(`From ${product.pain || "launch chaos"} to ${product.promise || "launch clarity"}`, 72)
    ],
    short_description: short(`${product.name} helps ${product.target_user} ${product.promise}`, 260),
    maker_story: short(
      `I built ${product.name} because ${product.pain || "launch work was scattered"}. The goal is simple: help ${product.target_user} move from uncertainty to a launch story, proof, and next actions they can defend.`,
      800
    ),
    launch_post: socialPosts[0].content,
    founder_comment: short(
      `Hey everyone, I am building ${product.name} for ${product.target_user}. The pain we saw: ${product.pain}. The product focuses on ${product.promise}. I would love sharp feedback on the story, proof, and workflow.`,
      700
    ),
    proof_bullets: proofBullets.length ? proofBullets : ["Add one customer quote or usage metric before launch."],
    objection_responses: [
      {
        objection: "Why does this need to exist?",
        response: `${product.name} focuses on a specific launch workflow for ${product.target_user}: ${product.promise}`
      },
      {
        objection: "Is this just another AI wrapper?",
        response: "The launch value comes from structured proof, assets, schedule, and output quality, not only text generation."
      }
    ],
    screenshot_checklist: screenshotPlan(product).map((item) => `${item.title}: ${item.description}`),
    launch_day_schedule: buildLaunchSchedule(product).map((item) => `${item.due}: ${item.label}`),
    risks: (product.signals ?? [])
      .filter((signal) => signal.status !== "closed")
      .map((signal) => signal.title)
      .slice(0, 5),
    next_actions: buildAssetChecklist(product)
      .filter((item) => !item.done)
      .map((item) => `Finish ${item.label.toLowerCase()}`)
      .slice(0, 5),
    generated_at: new Date().toISOString()
  };
}

export function summarizeLaunchKit(kit) {
  if (!kit) {
    return null;
  }
  return {
    primary_tagline: kit.primary_tagline,
    proof_count: kit.proof_bullets?.length ?? 0,
    risk_count: kit.risks?.length ?? 0,
    next_action_count: kit.next_actions?.length ?? 0,
    generated_at: kit.generated_at
  };
}

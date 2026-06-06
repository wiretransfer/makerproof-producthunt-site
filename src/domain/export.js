import { buildProductHuntProfile, buildProductHuntSubmission, productHuntChecklist } from "./productHunt.js";
import { calculateReadiness } from "./readiness.js";
import { buildSocialPosts } from "./social.js";

function section(title, body) {
  return `## ${title}\n\n${body}\n`;
}

function list(values) {
  return values.map((value) => `- ${value}`).join("\n");
}

export function productToMarkdown(product) {
  const kit = product.launch_kit;
  const readiness = calculateReadiness(product);
  const profile = buildProductHuntProfile(product, kit);
  const submission = buildProductHuntSubmission(product, kit);
  const checklist = productHuntChecklist(product);
  const social = buildSocialPosts(product, kit);
  const parts = [
    `# ${product.name} Launch Kit\n`,
    `Readiness: ${readiness.score} (${readiness.grade}) - ${readiness.gate}\n`,
    section(
      "Product Hunt Submission",
      [
        `URL: ${submission.url || "Add direct product page URL"}`,
        `Name: ${submission.name}`,
        `Tagline: ${submission.tagline}`,
        `Topics: ${submission.topics.join(", ")}`,
        `Pricing: ${submission.pricing_tag}`,
        `Status: ${submission.availability_status}`,
        `Thumbnail: ${submission.thumbnail.dimensions}`,
        `Gallery: ${submission.gallery.minimum_images}+ images at ${submission.gallery.recommended_dimensions}`,
        `YouTube: ${submission.youtube_video || "Optional"}`,
        `Interactive demo: ${submission.interactive_demo_url || "Optional"}`,
        `Makers: ${submission.makers.join(", ") || "Add Product Hunt usernames"}`,
        `X account: ${submission.x_account || "Optional"}`,
        `Schedule: ${submission.schedule.action} at ${submission.schedule.launch_time}`
      ].join("\n")
    ),
    section("Tagline", profile.tagline),
    section("Description", profile.description),
    section("Maker Story", profile.maker_comment),
    section("First Comment", submission.first_comment),
    section("Gallery Plan", list(submission.gallery.images.map((item) => `${item.title} (${item.dimensions}): ${item.description}`))),
    section("Proof", list((kit?.proof_bullets ?? product.proof.map((item) => item.content)).slice(0, 6))),
    section("Objection Responses", list((kit?.objection_responses ?? []).map((item) => `${item.objection}: ${item.response}`))),
    section("Social Posts", social.map((post) => `### ${post.channel}\n${post.content}`).join("\n\n")),
    section("Checklist", list(checklist.map((item) => `${item.done ? "[x]" : "[ ]"} ${item.label}`))),
    section("Next Actions", list(kit?.next_actions ?? readiness.blockers))
  ];
  return parts.join("\n").trim() + "\n";
}

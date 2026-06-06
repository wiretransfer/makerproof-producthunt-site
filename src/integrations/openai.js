import { buildLaunchKitInput } from "../domain/launchKit.js";

const RESPONSE_URL = "https://api.openai.com/v1/responses";

export function getOpenAIKey(env = process.env) {
  return env.OPENAI_API_KEY ?? env.openai_api_key;
}

export function extractOutputText(payload) {
  if (typeof payload.output_text === "string") return payload.output_text;
  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") return content.text;
    }
  }
  throw new Error("OpenAI response did not include output text.");
}

function responseSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: [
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
    ],
    properties: {
      primary_tagline: { type: "string" },
      tagline_options: { type: "array", minItems: 3, maxItems: 5, items: { type: "string" } },
      short_description: { type: "string" },
      maker_story: { type: "string" },
      launch_post: { type: "string" },
      founder_comment: { type: "string" },
      proof_bullets: { type: "array", minItems: 1, maxItems: 6, items: { type: "string" } },
      objection_responses: {
        type: "array",
        minItems: 2,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["objection", "response"],
          properties: {
            objection: { type: "string" },
            response: { type: "string" }
          }
        }
      },
      screenshot_checklist: { type: "array", minItems: 4, maxItems: 8, items: { type: "string" } },
      launch_day_schedule: { type: "array", minItems: 4, maxItems: 8, items: { type: "string" } },
      risks: { type: "array", minItems: 1, maxItems: 6, items: { type: "string" } },
      next_actions: { type: "array", minItems: 3, maxItems: 8, items: { type: "string" } }
    }
  };
}

export async function generateLaunchKit(product, options = {}) {
  const env = options.env ?? process.env;
  const apiKey = getOpenAIKey(env);
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required to generate a launch kit.");
  }
  const fetchImpl = options.fetchImpl ?? fetch;
  const requestBody = {
    model: env.OPENAI_MODEL ?? "gpt-5.5",
    input: [
      {
        role: "system",
        content:
          "You are a practical maker-launch strategist. Create specific Product Hunt-friendly launch output grounded only in the supplied product JSON."
      },
      {
        role: "user",
        content: JSON.stringify(buildLaunchKitInput(product))
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "upvotekit_launch_kit",
        strict: true,
        schema: responseSchema()
      }
    }
  };
  const response = await fetchImpl(RESPONSE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(requestBody)
  });
  if (!response.ok) throw new Error(`OpenAI request failed with status ${response.status}.`);
  return JSON.parse(extractOutputText(await response.json()));
}

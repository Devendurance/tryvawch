import { env } from "../env.js";

function baseUrl(): string {
  return (env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/+$/, "");
}

export function hasLlm(): boolean {
  return Boolean(env.OPENAI_API_KEY);
}

async function chat(input: {
  system: string;
  user: string;
  json: boolean;
}): Promise<string> {
  if (!env.OPENAI_API_KEY) throw new Error("No LLM API key configured.");

  const response = await fetch(`${baseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      temperature: 0,
      ...(input.json ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`LLM ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("LLM returned no content.");
  return content;
}

function stripFence(value: string): string {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

export async function llmJson(input: { system: string; user: string }): Promise<unknown> {
  const content = await chat({ ...input, json: true });
  return JSON.parse(stripFence(content));
}

export async function llmText(input: { system: string; user: string }): Promise<string> {
  return chat({ ...input, json: false });
}

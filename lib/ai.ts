import Anthropic from "@anthropic-ai/sdk";

export type Msg = { role: "user" | "assistant"; content: string };

export type UserProfile = {
  display_name?: string | null;
  about_you?: string | null;
  response_style?: string | null;
  custom_instructions?: string | null;
};

export type AgentConfig = {
  name: string;
  instructions: string;
  knowledge?: string | null;
};

export type ProjectConfig = {
  name: string;
  instructions?: string | null;
  knowledge?: string | null;
};

const BASE_PROMPT =
  "You are Zinttech AI, a helpful, friendly and knowledgeable assistant. Answer clearly and honestly. If you are not sure about something, say so. Use Markdown only where it helps readability (short lists, bold key terms, code blocks). For short answers, reply in plain sentences without headings.";

const SEARCH_ON =
  "\nYou can search the web. Use it for news, prices, weather, sports results and anything recent or time-sensitive, and say so if you could not find something.";

const SEARCH_OFF =
  "\nYou cannot browse the web right now. For news or anything recent that you cannot be sure about, say clearly that you cannot check current information and suggest a trusted news website. Never invent news or events.";

const STYLE_TEXT: Record<string, string> = {
  concise: "Keep answers short and direct. Skip filler.",
  detailed: "Give detailed, thorough answers with examples where useful.",
  friendly: "Use a warm, friendly, conversational tone.",
};

function todayString(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function searchEnabled(): boolean {
  return (
    (process.env.AI_PROVIDER || "gemini") !== "claude" &&
    process.env.GEMINI_SEARCH !== "off"
  );
}

function projectBlock(project: ProjectConfig): string {
  let block = `\n\nThe user is working inside a project called "${project.name.slice(0, 80)}".`;
  if (project.instructions) {
    block += `\nProject instructions (follow these in this project):\n${project.instructions.slice(0, 4000)}`;
  }
  if (project.knowledge) {
    block += `\n\nProject notes and reference material. Use them when relevant, and do not invent details that are not in them:\n${project.knowledge.slice(0, 20000)}`;
  }
  return block;
}

function buildSystemPrompt(
  profile?: UserProfile,
  project?: ProjectConfig
): string {
  let prompt = BASE_PROMPT;
  prompt += `\nToday's date is ${todayString()}.`;
  if (profile?.display_name)
    prompt += `\nThe user's name is ${profile.display_name.slice(0, 60)}.`;
  if (profile?.about_you)
    prompt += `\nAbout the user: ${profile.about_you.slice(0, 1000)}`;
  const style = profile?.response_style
    ? STYLE_TEXT[profile.response_style]
    : undefined;
  if (style) prompt += `\n${style}`;
  if (profile?.custom_instructions)
    prompt += `\nThe user's own instructions for how you should respond (follow them unless they conflict with safety or honesty): ${profile.custom_instructions.slice(0, 1500)}`;
  if (project) prompt += projectBlock(project);
  return prompt;
}

function buildAgentPrompt(agent: AgentConfig): string {
  let prompt = `You are "${agent.name.slice(0, 60)}", an AI agent built on Zinttech AI. Stay in this role.`;
  prompt += `\nToday's date is ${todayString()}.`;
  prompt += `\n\nInstructions from your owner:\n${agent.instructions.slice(0, 4000)}`;
  if (agent.knowledge) {
    prompt += `\n\nBusiness knowledge you can rely on. Answer from it. If the answer is not in it, say you are not sure and suggest contacting the owner instead of guessing:\n${agent.knowledge.slice(0, 12000)}`;
  }
  prompt +=
    "\n\nRules: If someone sincerely asks, say you are an AI assistant. Never ask for card numbers or other payment details in the chat. When a customer is ready to pay, give them the payment link from your knowledge if there is one, and otherwise tell them how to contact the owner. Keep replies short and conversational, and use Markdown only where it truly helps.";
  return prompt;
}

async function askGemini(
  messages: Msg[],
  baseSystem: string,
  allowSearch: boolean
): Promise<string> {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const wantSearch = allowSearch && searchEnabled();

  function call(withSearch: boolean) {
    const system =
      baseSystem +
      (allowSearch ? (withSearch ? SEARCH_ON : SEARCH_OFF) : "");
    return fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY || "",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          ...(withSearch ? { tools: [{ google_search: {} }] } : {}),
        }),
      }
    );
  }

  let res = await call(wantSearch);
  if (!res.ok && wantSearch) {
    console.warn(
      "SEARCH FAILED, falling back to normal chat:",
      res.status,
      await res.text()
    );
    res = await call(false);
  }
  if (!res.ok) {
    throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  const parts: { text?: string }[] = candidate?.content?.parts ?? [];
  let text = parts.map((p) => p.text ?? "").join("");

  const chunks: { web?: { uri?: string; title?: string } }[] =
    candidate?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const links: string[] = [];
  for (const c of chunks) {
    const uri = c.web?.uri;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      links.push(`- [${c.web?.title || uri}](${uri})`);
    }
  }
  if (links.length > 0) {
    text += `\n\n**Sources**\n${links.slice(0, 5).join("\n")}`;
  }
  return text;
}

async function askClaude(
  messages: Msg[],
  baseSystem: string,
  allowSearch: boolean
): Promise<string> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const response = await client.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
    max_tokens: 1500,
    system: baseSystem + (allowSearch ? SEARCH_OFF : ""),
    messages,
  });
  return response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");
}

export async function generateReply(
  messages: Msg[],
  profile?: UserProfile,
  agent?: AgentConfig,
  project?: ProjectConfig
): Promise<string> {
  const system = agent
    ? buildAgentPrompt(agent)
    : buildSystemPrompt(profile, project);
  const allowSearch = !agent;
  const provider = process.env.AI_PROVIDER || "gemini";
  return provider === "claude"
    ? askClaude(messages, system, allowSearch)
    : askGemini(messages, system, allowSearch);
}
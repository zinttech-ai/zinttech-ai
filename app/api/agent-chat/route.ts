import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";
import { generateReply } from "../../../lib/ai";
import { defaultGreeting } from "../../../lib/greeting";

const PER_MINUTE_LIMIT = 20;
const MONTHLY_LIMIT = 500;
const MAX_HISTORY = 20;
const MAX_MESSAGE_CHARS = 2000;

type InMsg = { role: "user" | "assistant"; content: string };

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

function cors(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Api-Key",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function respond(body: object, status: number, origin: string | null) {
  return NextResponse.json(body, { status, headers: cors(origin) });
}

function hostAllowed(origin: string | null, allowed: string[]) {
  if (allowed.length === 0) return true;
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return allowed.some((d) => host === d || host.endsWith("." + d));
  } catch {
    return false;
  }
}

function cleanMessages(input: unknown): InMsg[] {
  if (!Array.isArray(input)) return [];
  const out: InMsg[] = [];
  for (const m of input) {
    if (m && typeof m === "object") {
      const { role, content } = m as { role?: unknown; content?: unknown };
      if (
        (role === "user" || role === "assistant") &&
        typeof content === "string" &&
        content.trim()
      ) {
        out.push({ role, content: content.slice(0, MAX_MESSAGE_CHARS) });
      }
    }
  }
  const recent = out.slice(-MAX_HISTORY);
  while (recent.length > 0 && recent[0].role !== "user") recent.shift();
  return recent;
}

async function authorize(req: Request) {
  const origin = req.headers.get("origin");
  const key = req.headers.get("x-api-key")?.trim();
  if (!key || key.length > 100) {
    return { fail: respond({ error: "Missing API key." }, 401, origin) };
  }

  const client = db();
  const hash = createHash("sha256").update(key).digest("hex");
  const { data: keyRow } = await client
    .from("api_keys")
    .select("id, user_id, agent_id, allowed_domains")
    .eq("key_hash", hash)
    .maybeSingle();

  if (!keyRow) {
    return {
      fail: respond({ error: "This chat is not available." }, 401, origin),
    };
  }
  if (!hostAllowed(origin, keyRow.allowed_domains ?? [])) {
    return {
      fail: respond(
        { error: "This chat is not enabled for this website." },
        403,
        origin
      ),
    };
  }

  const { data: agent } = await client
    .from("agents")
        .select(
      "name, description, instructions, knowledge, assistant_name, business_name, greeting"
    )
    .eq("id", keyRow.agent_id)
    .maybeSingle();
  if (!agent) {
    return {
      fail: respond({ error: "This chat is not available." }, 404, origin),
    };
  }

  return { client, keyRow, agent, origin };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: cors(req.headers.get("origin")),
  });
}

export async function GET(req: Request) {
  const auth = await authorize(req);
  if ("fail" in auth) return auth.fail;
    return respond(
    {
      name: auth.agent.assistant_name || auth.agent.name,
      description: auth.agent.description ?? "",
      greeting: auth.agent.greeting?.trim() || defaultGreeting(auth.agent),
    },
    200,
    auth.origin
  );
}

export async function POST(req: Request) {
  try {
    const auth = await authorize(req);
    if ("fail" in auth) return auth.fail;
    const { client, keyRow, agent, origin } = auth;

    const body = await req.json().catch(() => ({}));
    const messages = cleanMessages(body.messages);
    if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
      return respond({ error: "Please type a message." }, 400, origin);
    }

    const minuteAgo = new Date(Date.now() - 60_000).toISOString();
    const { count: recent } = await client
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("api_key_id", keyRow.id)
      .gte("created_at", minuteAgo);
    if ((recent ?? 0) >= PER_MINUTE_LIMIT) {
      return respond(
        { error: "Too many messages at once. Please wait a moment and try again." },
        429,
        origin
      );
    }

    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    ).toISOString();
    const { count: monthly } = await client
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", keyRow.user_id)
      .gte("created_at", monthStart);
    if ((monthly ?? 0) >= MONTHLY_LIMIT) {
      return respond(
        {
          error:
            "This assistant has reached its monthly message limit. Please contact the business directly.",
        },
        429,
        origin
      );
    }

    await client.from("usage_events").insert({
      owner_id: keyRow.user_id,
      agent_id: keyRow.agent_id,
      api_key_id: keyRow.id,
    });
    await client
      .from("api_keys")
      .update({ last_used_at: new Date().toISOString() })
      .eq("id", keyRow.id);

    try {
            const text = await generateReply(messages, undefined, {
        name: agent.name,
        instructions: agent.instructions,
        knowledge: agent.knowledge,
        assistant_name: agent.assistant_name,
        business_name: agent.business_name,
      });
      return respond({ reply: text }, 200, origin);
    } catch (e) {
           console.error("AGENT CHAT FAILED:", {
        provider: process.env.AI_PROVIDER,
        model: process.env.CLAUDE_MODEL,
        hasClaudeKey: !!process.env.ANTHROPIC_API_KEY,
        error: String(e),
      });
      const busy = String(e).includes("429");
      return respond(
        {
          reply: busy
            ? "I'm a bit busy right now. Please try again in a minute."
            : "Sorry, I'm having trouble right now. Please try again shortly.",
        },
        200,
        origin
      );
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
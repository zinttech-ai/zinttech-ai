import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  generateReply,
  type AgentConfig,
  type ProjectConfig,
} from "../../../lib/ai";

const TRIAL_DAILY_LIMIT = 30;

export async function POST(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json(
        { reply: "Please sign in to chat." },
        { status: 401 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: userData, error: authError } =
      await supabase.auth.getUser(token);
    if (authError || !userData.user) {
      return NextResponse.json(
        { reply: "Your session expired. Please sign in again." },
        { status: 401 }
      );
    }
    const uid = userData.user.id;

    const { messages, agentId, projectId } = await req.json();

    let agent: AgentConfig | undefined;
    if (agentId) {
      const admin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false } }
      );

      const { data: found } = await admin
        .from("agents")
                .select(
          "name, instructions, knowledge, visibility, user_id, assistant_name, business_name"
        )
        .eq("id", agentId)
        .maybeSingle();

      const mine = found?.user_id === uid;
      if (!found || (!mine && found.visibility !== "public")) {
        return NextResponse.json({
          reply: "This agent is no longer available.",
        });
      }

      if (!mine) {
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { count } = await admin
          .from("trial_events")
          .select("id", { count: "exact", head: true })
          .eq("visitor_id", uid)
          .gte("created_at", dayAgo);
        if ((count ?? 0) >= TRIAL_DAILY_LIMIT) {
          return NextResponse.json({
            reply:
              "You have reached today's limit for trying agents. Please come back tomorrow.",
          });
        }
        await admin
          .from("trial_events")
          .insert({ visitor_id: uid, agent_id: agentId });
      }

            agent = {
        name: found.name,
        instructions: found.instructions,
        knowledge: found.knowledge,
        assistant_name: found.assistant_name,
        business_name: found.business_name,
      };
    }

    let project: ProjectConfig | undefined;
    if (!agentId && projectId) {
      const { data: p } = await supabase
        .from("projects")
        .select("name, instructions, knowledge")
        .eq("id", projectId)
        .maybeSingle();
      if (p) project = p;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, about_you, response_style, custom_instructions")
      .eq("user_id", uid)
      .maybeSingle();

    const reply = await generateReply(
      messages,
      profile ?? undefined,
      agent,
      project
    );
    return NextResponse.json({ reply });
  } catch (error) {
    console.error(error);
    const message = String(error);
    if (message.includes("429")) {
      return NextResponse.json({
        reply: "I'm a bit busy right now. Please try again in a minute.",
      });
    }
    const detail =
      process.env.NODE_ENV !== "production" ? message : "Chat failed";
    return NextResponse.json({ reply: `Error: ${detail}` });
  }
}
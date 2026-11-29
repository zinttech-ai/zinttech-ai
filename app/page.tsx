"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { safeUrl } from "../lib/url";
import { exportPdf, exportText } from "../lib/exportChat";
import {
  emptyProfile,
  type Agent,
  type Msg,
  type Profile,
  type Project,
  type Rating,
} from "../lib/types";
import Sidebar, { type Conversation } from "../components/Sidebar";
import AuthForm from "../components/AuthForm";
import Markdown from "../components/Markdown";
import MessageActions from "../components/MessageActions";
import ExportMenu from "../components/ExportMenu";
import FeedbackModal from "../components/FeedbackModal";
import ProfileModal from "../components/ProfileModal";
import AgentsPanel from "../components/AgentsPanel";
import KeysPanel from "../components/KeysPanel";
import ProjectsPanel from "../components/ProjectsPanel";
import AppsPanel from "../components/AppsPanel";
import VoiceButton from "../components/VoiceButton";
import { defaultGreeting } from "../lib/greeting";
import Landing from "../components/Landing";

type MarketRow = {
  id: string;
  name: string;
  description: string | null;
  creator_name: string;
  organization_name: string;
  organization_website: string | null;
};

function toExternal(m: MarketRow): Agent {
  return {
    id: m.id,
    name: m.name,
    description: m.description ?? "",
    instructions: "",
    knowledge: "",
    visibility: "public",
    creator_name: m.creator_name,
    organization_name: m.organization_name,
    organization_website: m.organization_website ?? "",
    external: true,
  };
}

const MARKET_COLUMNS =
  "id, name, description, creator_name, organization_name, organization_website";

async function askAI(
  history: Msg[],
  token: string,
  agentId?: string,
  projectId?: string
): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messages: history.map((m) => ({ role: m.role, content: m.content })),
        agentId,
        projectId,
      }),
    });
    const data = await res.json();
    return data.reply ?? "Something went wrong.";
  } catch {
    return "Network error.";
  }
}

export default function Home() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [activeAgent, setActiveAgent] = useState<Agent | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showAgents, setShowAgents] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [showApps, setShowApps] = useState(false);
    const [showAuth, setShowAuth] = useState<null | "signin" | "signup">(null);
  const [keysFor, setKeysFor] = useState<Agent | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedbackFor, setFeedbackFor] = useState<{
    msg: Msg;
    rating: Rating;
  } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const userId = session?.user.id;

  useEffect(() => {
    setSidebarOpen(window.innerWidth >= 768);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadConversations = useCallback(async () => {
    const { data } = await supabase
      .from("conversations")
      .select("id, title, agent_id, project_id")
      .order("updated_at", { ascending: false });
    setConversations(data ?? []);
  }, []);

  const loadAgents = useCallback(async () => {
    const { data } = await supabase
      .from("agents")
      .select("id, name, description, instructions, knowledge, visibility, assistant_name, business_name, greeting")
      .order("created_at", { ascending: false });
    const list = (data ?? []) as Agent[];
    setAgents(list);
    setActiveAgent((prev) => {
      if (!prev) return null;
      if (prev.external) return prev;
      return list.find((a) => a.id === prev.id) ?? null;
    });
  }, []);

  const loadProjects = useCallback(async () => {
    const { data } = await supabase
      .from("projects")
      .select("id, name, description, instructions, knowledge")
      .order("created_at", { ascending: false });
    const list = (data ?? []) as Project[];
    setProjects(list);
    setActiveProject((prev) =>
      prev ? (list.find((p) => p.id === prev.id) ?? null) : null
    );
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (userId) {
      loadConversations();
      loadAgents();
      loadProjects();
      supabase
        .from("profiles")
        .select(
          "display_name, avatar_url, about_you, response_style, custom_instructions, organization_name, organization_website"
        )
        .eq("user_id", userId)
        .maybeSingle()
        .then(({ data }) => {
          if (data) setProfile({ ...emptyProfile, ...data });
        });
    } else {
      setConversations([]);
      setAgents([]);
      setActiveAgent(null);
      setProjects([]);
      setActiveProject(null);
      setActiveId(null);
      setMessages([]);
      setProfile(emptyProfile);
    }
  }, [userId, loadConversations, loadAgents, loadProjects]);

  useEffect(() => {
    if (!userId) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get("agent");
    const wantsApps = params.get("apps");
    if (!id && !wantsApps) return;
    window.history.replaceState(null, "", "/");
    if (wantsApps) setShowApps(true);
    if (!id) return;
    (async () => {
      const { data: own } = await supabase
        .from("agents")
        .select("id, name, description, instructions, knowledge, visibility, assistant_name, business_name, greeting")
        .eq("id", id)
        .maybeSingle();
      if (own) {
        startAgentChat(own as Agent);
        return;
      }
      const { data: m } = await supabase
        .from("marketplace_agents")
        .select(MARKET_COLUMNS)
        .eq("id", id)
        .maybeSingle();
      if (m) startAgentChat(toExternal(m as MarketRow));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    const q = search.trim();
    if (!userId || q.length < 2) {
      setMatchedIds([]);
      return;
    }
    const t = setTimeout(async () => {
      const safe = q.replace(/[\\%_]/g, (c) => `\\${c}`);
      const { data } = await supabase
        .from("messages")
        .select("conversation_id")
        .ilike("content", `%${safe}%`)
        .limit(100);
      setMatchedIds(
        Array.from(new Set((data ?? []).map((r) => r.conversation_id as string)))
      );
    }, 300);
    return () => clearTimeout(t);
  }, [search, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function closeOnMobile() {
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  function newChat() {
    setActiveId(null);
    setActiveAgent(null);
    setActiveProject(null);
    setMessages([]);
    setInput("");
    closeOnMobile();
  }

  function startAgentChat(agent: Agent) {
    setActiveId(null);
    setActiveAgent(agent);
    setActiveProject(null);
    setMessages([]);
    setInput("");
    setShowAgents(false);
    closeOnMobile();
  }

  function startProjectChat(project: Project) {
    setActiveId(null);
    setActiveAgent(null);
    setActiveProject(project);
    setMessages([]);
    setInput("");
    setShowProjects(false);
    closeOnMobile();
  }

  async function openConversation(id: string) {
    setActiveId(id);
    setShowProjects(false);
    closeOnMobile();

    const convo = conversations.find((c) => c.id === id);
    let agent = agents.find((a) => a.id === convo?.agent_id) ?? null;
    if (!agent && convo?.agent_id) {
      const { data: m } = await supabase
        .from("marketplace_agents")
        .select(MARKET_COLUMNS)
        .eq("id", convo.agent_id)
        .maybeSingle();
      if (m) agent = toExternal(m as MarketRow);
    }
    setActiveAgent(agent);
    setActiveProject(
      agent ? null : (projects.find((p) => p.id === convo?.project_id) ?? null)
    );

    const { data } = await supabase
      .from("messages")
      .select("id, role, content")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    const rows = (data ?? []) as Msg[];
    const ids = rows.map((r) => r.id).filter(Boolean) as string[];

    let ratings: Record<string, Rating> = {};
    if (ids.length > 0) {
      const { data: fb } = await supabase
        .from("feedback")
        .select("message_id, rating")
        .in("message_id", ids);
      ratings = Object.fromEntries(
        (fb ?? []).map((f) => [f.message_id, f.rating as Rating])
      );
    }
    setMessages(
      rows.map((r) => ({ ...r, rating: r.id ? ratings[r.id] : undefined }))
    );
  }

  async function saveAssistant(convoId: string | null, reply: string) {
    if (!convoId) return undefined;
    const { data } = await supabase
      .from("messages")
      .insert({ conversation_id: convoId, role: "assistant", content: reply })
      .select("id")
      .single();
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", convoId);
    return data?.id as string | undefined;
  }

  async function send() {
    const text = input.trim();
    if (!text || loading || !session) return;

    const history: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(history);
    setInput("");
    setLoading(true);

    let convoId = activeId;
    if (!convoId) {
      const { data } = await supabase
        .from("conversations")
        .insert({
          title: text.slice(0, 40),
          agent_id: activeAgent?.id ?? null,
          project_id: activeAgent ? null : (activeProject?.id ?? null),
        })
        .select("id")
        .single();
      convoId = data?.id ?? null;
      setActiveId(convoId);
    }
    if (convoId) {
      await supabase
        .from("messages")
        .insert({ conversation_id: convoId, role: "user", content: text });
    }

    const reply = await askAI(
      history,
      session.access_token,
      activeAgent?.id,
      activeAgent ? undefined : activeProject?.id
    );
    const id = await saveAssistant(convoId, reply);
    setMessages([...history, { id, role: "assistant", content: reply }]);
    loadConversations();
    setLoading(false);
  }

  async function regenerate() {
    if (loading || !session || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.role !== "assistant") return;

    const history = messages.slice(0, -1);
    setMessages(history);
    setLoading(true);
    if (last.id) await supabase.from("messages").delete().eq("id", last.id);

    const reply = await askAI(
      history,
      session.access_token,
      activeAgent?.id,
      activeAgent ? undefined : activeProject?.id
    );
    const id = await saveAssistant(activeId, reply);
    setMessages([...history, { id, role: "assistant", content: reply }]);
    setLoading(false);
  }

  async function submitFeedback(reason: string, comment: string) {
    if (!feedbackFor || !session) return;
    const { msg, rating } = feedbackFor;
    if (msg.id) {
      await supabase.from("feedback").upsert(
        {
          user_id: session.user.id,
          message_id: msg.id,
          rating,
          reason,
          comment,
        },
        { onConflict: "user_id,message_id" }
      );
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, rating } : m))
    );
    setFeedbackFor(null);
  }

  if (!ready) {
    return <div className="min-h-dvh bg-neutral-900" />;
  }
   if (!session) {
    return showAuth ? (
      <AuthForm initialMode={showAuth} onBack={() => setShowAuth(null)} />
    ) : (
      <Landing
        onSignIn={() => setShowAuth("signin")}
        onSignUp={() => setShowAuth("signup")}
      />
    );
  }

    const botName = activeAgent
    ? activeAgent.assistant_name || activeAgent.name
    : "Zinttech AI";
  const orgUrl = safeUrl(activeAgent?.organization_website);
  const projectNames = Object.fromEntries(projects.map((p) => [p.id, p.name]));
  const convoTitle =
    conversations.find((c) => c.id === activeId)?.title ?? "Chat";
  const q = search.trim().toLowerCase();
  const visibleChats = q
    ? conversations.filter(
        (c) => c.title.toLowerCase().includes(q) || matchedIds.includes(c.id)
      )
    : conversations;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-neutral-900 text-white">
      <Sidebar
        open={sidebarOpen}
        conversations={visibleChats}
        projectNames={projectNames}
        activeId={activeId}
        search={search}
        email={session.user.email ?? ""}
        profile={profile}
        onSearch={setSearch}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        onSelect={openConversation}
        onOpenAgents={() => {
          setShowAgents(true);
          closeOnMobile();
        }}
        onOpenProjects={() => {
          setShowProjects(true);
          closeOnMobile();
        }}
        onOpenMarketplace={() => router.push("/marketplace")}
        onOpenApps={() => {
          setShowApps(true);
          closeOnMobile();
        }}
        onOpenProfile={() => setShowProfile(true)}
        onOpenSettings={() => router.push("/settings")}
                onSignOut={() => {
          supabase.auth.signOut();
          setShowAuth(null);
        }}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-3 py-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="truncate font-semibold text-white/80">{botName}</span>
          {activeAgent && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
              Agent
            </span>
          )}
          {!activeAgent && activeProject && (
            <span className="truncate rounded-full bg-white/15 px-2 py-0.5 text-xs">
              Project: {activeProject.name}
            </span>
          )}
          {messages.length > 0 && (
            <ExportMenu
              onPdf={() =>
                exportPdf({ title: convoTitle, botName, messages })
              }
              onText={() =>
                exportText({ title: convoTitle, botName, messages })
              }
            />
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center px-4 text-center">
              {activeAgent ? (
                <div>
                                    <div className="text-2xl font-semibold text-white/90 md:text-3xl">
                    {activeAgent.assistant_name || activeAgent.name}
                  </div>
                  <p className="mt-2 text-white/80">
                    {activeAgent.greeting?.trim() || defaultGreeting(activeAgent)}
                  </p>
                  {activeAgent.description && (
                    <p className="mt-2 text-white/60">
                      {activeAgent.description}
                    </p>
                  )}
                  {activeAgent.external && (
                    <p className="mt-3 text-sm text-white/50">
                      By {activeAgent.creator_name}
                      {activeAgent.organization_name && (
                        <>
                          {" "}
                          ·{" "}
                          {orgUrl ? (
                            <a
                              href={orgUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-red-300 underline"
                            >
                              {activeAgent.organization_name}
                            </a>
                          ) : (
                            activeAgent.organization_name
                          )}
                        </>
                      )}
                    </p>
                  )}
                </div>
              ) : activeProject ? (
                <div>
                  <div className="text-2xl font-semibold text-white/90 md:text-3xl">
                    {activeProject.name}
                  </div>
                  <p className="mt-2 text-white/60">
                    {activeProject.description || "New chat in this project"}
                  </p>
                </div>
              ) : (
                <div className="text-2xl font-semibold text-white/80 md:text-3xl">
                  {profile.display_name
                    ? `How can I help you today, ${profile.display_name}?`
                    : "How can I help you today?"}
                </div>
              )}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div
                    key={i}
                    className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-[#7a1212] px-4 py-3"
                  >
                    {m.content}
                  </div>
                ) : (
                  <div key={i} className="max-w-[95%]">
                    <div className="break-words rounded-2xl bg-neutral-800 px-4 py-3">
                      <Markdown text={m.content} />
                    </div>
                    <MessageActions
                      text={m.content}
                      rating={m.rating}
                      canRate={!!m.id}
                      canRegenerate={i === messages.length - 1 && !loading}
                      onRate={(rating) => setFeedbackFor({ msg: m, rating })}
                      onRegenerate={regenerate}
                      onExport={() =>
                        exportPdf({
                          title: convoTitle,
                          botName,
                          messages: [m],
                        })
                      }
                    />
                  </div>
                )
              )}
              {loading && <div className="text-white/50">Thinking...</div>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="mx-auto w-full max-w-2xl px-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-4">
          <div className="flex items-center gap-2 rounded-2xl bg-neutral-800 p-2">
            <input
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base outline-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={`Message ${botName}...`}
            />
            <VoiceButton
              token={session.access_token}
              disabled={loading}
              onText={(t) => setInput((prev) => (prev ? `${prev} ${t}` : t))}
            />
            <button
              onClick={send}
              className="rounded-xl bg-[#7a1212] px-5 py-2 font-semibold hover:bg-[#931818]"
            >
              Send
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-white/50">
            Zinttech AI can make mistakes. Please review important information
            before relying on it.
          </p>
        </div>
      </main>

      {showApps && <AppsPanel onClose={() => setShowApps(false)} />}

      {showProjects && (
        <ProjectsPanel
          userId={session.user.id}
          projects={projects}
          conversations={conversations}
          onClose={() => setShowProjects(false)}
          onChanged={loadProjects}
          onNewChat={startProjectChat}
          onOpenChat={openConversation}
        />
      )}

      {showAgents && (
        <AgentsPanel
          userId={session.user.id}
          agents={agents}
          onClose={() => setShowAgents(false)}
          onChanged={loadAgents}
          onChat={startAgentChat}
          onKeys={(a) => {
            setShowAgents(false);
            setKeysFor(a);
          }}
        />
      )}

      {keysFor && (
        <KeysPanel
          userId={session.user.id}
          agent={keysFor}
          onClose={() => {
            setKeysFor(null);
            setShowAgents(true);
          }}
        />
      )}

      {showProfile && (
        <ProfileModal
          userId={session.user.id}
          email={session.user.email ?? ""}
          profile={profile}
          onClose={() => setShowProfile(false)}
          onSaved={(p) => setProfile((prev) => ({ ...prev, ...p }))}
        />
      )}

      {feedbackFor && (
        <FeedbackModal
          rating={feedbackFor.rating}
          onClose={() => setFeedbackFor(null)}
          onSubmit={submitFeedback}
        />
      )}
    </div>
  );
}
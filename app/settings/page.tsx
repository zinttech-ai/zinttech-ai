"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import {
  MAX_AGENTS,
  MAX_API_KEYS,
  MAX_PROJECTS,
  MONTHLY_WIDGET_MESSAGES,
} from "../../lib/types";
import AuthForm from "../../components/AuthForm";
import SiteFooter from "../../components/SiteFooter";

type Section = "general" | "personalization" | "data" | "plan" | "apps";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "general", label: "General" },
  { id: "personalization", label: "Personalization" },
  { id: "data", label: "Data controls" },
  { id: "plan", label: "Plan and usage" },
  { id: "apps", label: "Connected apps" },
];

const card = "rounded-2xl bg-neutral-800 p-5";
const field = "w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none";
const primaryBtn =
  "rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-50";
const dangerBtn =
  "rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold hover:bg-red-600 disabled:opacity-50";
const ghostBtn =
  "rounded-lg bg-neutral-700 px-4 py-2 text-sm hover:bg-neutral-600 disabled:opacity-50";

const STYLES = [
  { value: "balanced", label: "Balanced (default)" },
  { value: "concise", label: "Short and direct" },
  { value: "detailed", label: "Detailed and thorough" },
  { value: "friendly", label: "Warm and conversational" },
];

function downloadFile(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function fetchAll(table: string, columns: string) {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    const batch = (data ?? []) as unknown as Record<string, unknown>[];
    rows.push(...batch);
    if (batch.length < 1000) break;
  }
  return rows;
}

function GeneralSection({ session }: { session: Session }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  async function changePassword() {
    setOk(false);
    if (pw.length < 6) {
      setMsg("Use at least 6 characters.");
      return;
    }
    if (pw !== pw2) {
      setMsg("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) {
      setMsg(error.message);
    } else {
      setOk(true);
      setMsg("Password updated.");
      setPw("");
      setPw2("");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div className={card}>
        <h2 className="mb-3 font-semibold">Account</h2>
        <div className="text-sm text-white/50">Email</div>
        <div className="mb-4 truncate">{session.user.email}</div>
        <button onClick={() => supabase.auth.signOut()} className={ghostBtn}>
          Sign out
        </button>
      </div>

      <div className={card}>
        <h2 className="mb-3 font-semibold">Change password</h2>
        <div className="space-y-3">
          <input
            type="password"
            className={field}
            placeholder="New password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          <input
            type="password"
            className={field}
            placeholder="Repeat new password"
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
          />
          <button onClick={changePassword} disabled={busy} className={primaryBtn}>
            {busy ? "Saving..." : "Update password"}
          </button>
          {msg && (
            <p className={`text-sm ${ok ? "text-green-400" : "text-red-300"}`}>
              {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function PersonalizationSection({ userId }: { userId: string }) {
  const [loaded, setLoaded] = useState(false);
  const [about, setAbout] = useState("");
  const [style, setStyle] = useState("balanced");
  const [instructions, setInstructions] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("profiles")
      .select("about_you, response_style, custom_instructions")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setAbout(data.about_you ?? "");
          setStyle(data.response_style ?? "balanced");
          setInstructions(data.custom_instructions ?? "");
        }
        setLoaded(true);
      });
  }, [userId]);

  async function save() {
    setBusy(true);
    setMsg("");
    setOk(false);
    const { error } = await supabase.from("profiles").upsert({
      user_id: userId,
      about_you: about,
      response_style: style,
      custom_instructions: instructions,
      updated_at: new Date().toISOString(),
    });
    if (error) setMsg(error.message);
    else {
      setOk(true);
      setMsg("Saved.");
    }
    setBusy(false);
  }

  if (!loaded) return <p className="text-white/50">Loading...</p>;

  return (
    <div className={card}>
      <h2 className="mb-4 font-semibold">Personalization</h2>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-white/70">About you</label>
          <textarea
            className={`${field} h-24 resize-none md:text-sm`}
            maxLength={1000}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="For example: I run a small bakery and I am learning to code."
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">
            How should the AI answer you?
          </label>
          <select
            className={field}
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          >
            {STYLES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/70">
            Custom instructions
          </label>
          <textarea
            className={`${field} h-28 resize-none md:text-sm`}
            maxLength={1500}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="For example: Explain things step by step and use simple words."
          />
        </div>
        <button onClick={save} disabled={busy} className={primaryBtn}>
          {busy ? "Saving..." : "Save"}
        </button>
        {msg && (
          <p className={`text-sm ${ok ? "text-green-400" : "text-red-300"}`}>
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}

function DataSection({ session }: { session: Session }) {
  const router = useRouter();
  const userId = session.user.id;
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");

  async function exportAll() {
    setBusy(true);
    setMsg("");
    setOk(false);
    try {
      const [profile, agents, projects, conversations, messages, feedback, keys] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("user_id", userId)
            .maybeSingle()
            .then((r) => r.data),
          fetchAll(
            "agents",
            "id, name, description, instructions, knowledge, visibility, created_at"
          ),
          fetchAll(
            "projects",
            "id, name, description, instructions, knowledge, created_at"
          ),
          fetchAll(
            "conversations",
            "id, title, agent_id, project_id, created_at, updated_at"
          ),
          fetchAll(
            "messages",
            "id, conversation_id, role, content, created_at"
          ),
          fetchAll(
            "feedback",
            "id, message_id, rating, reason, comment, created_at"
          ),
          fetchAll(
            "api_keys",
            "id, agent_id, name, key_prefix, allowed_domains, created_at"
          ),
        ]);

      messages.sort((a, b) =>
        String(a.created_at).localeCompare(String(b.created_at))
      );

      const out = {
        exported_at: new Date().toISOString(),
        account: { id: userId, email: session.user.email },
        profile,
        agents,
        projects,
        api_keys: keys,
        conversations,
        messages,
        feedback,
      };
      downloadFile(
        "zinttech-ai-my-data.json",
        JSON.stringify(out, null, 2),
        "application/json"
      );
      setOk(true);
      setMsg("Your data has been downloaded.");
    } catch {
      setMsg("Could not export your data. Please try again.");
    }
    setBusy(false);
  }

  async function deleteChats() {
    if (
      !window.confirm(
        "Delete ALL your chats? This cannot be undone. Your agents and projects will stay."
      )
    )
      return;
    setBusy(true);
    setMsg("");
    setOk(false);
    const f = await supabase.from("feedback").delete().eq("user_id", userId);
    const c = await supabase.from("conversations").delete().eq("user_id", userId);
    if (f.error || c.error) setMsg((c.error || f.error)!.message);
    else {
      setOk(true);
      setMsg("All your chats were deleted.");
    }
    setBusy(false);
  }

  async function deleteAccount() {
    setBusy(true);
    setMsg("");
    setOk(false);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ confirm }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not delete the account.");
        setBusy(false);
        return;
      }
      await supabase.auth.signOut({ scope: "local" });
      router.push("/");
    } catch {
      setMsg("Network error. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className={card}>
        <h2 className="mb-1 font-semibold">Export your data</h2>
        <p className="mb-3 text-sm text-white/60">
          Download a copy of your profile, chats, agents, projects and feedback
          as a file.
        </p>
        <button onClick={exportAll} disabled={busy} className={primaryBtn}>
          {busy ? "Working..." : "Export my data"}
        </button>
      </div>

      <div className={card}>
        <h2 className="mb-1 font-semibold">Delete all chats</h2>
        <p className="mb-3 text-sm text-white/60">
          Removes every chat and its messages. Agents and projects stay.
        </p>
        <button onClick={deleteChats} disabled={busy} className={dangerBtn}>
          Delete all chats
        </button>
      </div>

      <div className={`${card} border border-red-900`}>
        <h2 className="mb-1 font-semibold text-red-300">Delete account</h2>
        <p className="mb-3 text-sm text-white/60">
          Permanently deletes your account and everything in it: chats,
          agents, projects, API keys and profile. Websites using your keys
          will stop working. This cannot be undone.
        </p>
        <input
          className={`${field} mb-3`}
          placeholder="Type DELETE to confirm"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button
          onClick={deleteAccount}
          disabled={busy || confirm !== "DELETE"}
          className={dangerBtn}
        >
          Delete my account
        </button>
      </div>

      {msg && (
        <p className={`text-sm ${ok ? "text-green-400" : "text-red-300"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}

function UsageRow({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-white/60">
          {used} of {limit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-neutral-700">
        <div
          className="h-2 rounded-full bg-[#7a1212]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function PlanSection() {
  const [usage, setUsage] = useState<{
    agents: number;
    keys: number;
    projects: number;
    messages: number;
  } | null>(null);

  useEffect(() => {
    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    ).toISOString();
    const head = { count: "exact" as const, head: true };
    Promise.all([
      supabase.from("agents").select("id", head),
      supabase.from("api_keys").select("id", head),
      supabase.from("projects").select("id", head),
      supabase.from("usage_events").select("id", head).gte("created_at", monthStart),
    ]).then(([a, k, p, u]) =>
      setUsage({
        agents: a.count ?? 0,
        keys: k.count ?? 0,
        projects: p.count ?? 0,
        messages: u.count ?? 0,
      })
    );
  }, []);

  return (
    <div className={card}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Free plan</h2>
        <Link href="/plans" className="text-sm text-red-300 underline">
          See all plans
        </Link>
      </div>
      {!usage ? (
        <p className="text-white/50">Loading...</p>
      ) : (
        <>
          <UsageRow label="Agents" used={usage.agents} limit={MAX_AGENTS} />
          <UsageRow label="API keys" used={usage.keys} limit={MAX_API_KEYS} />
          <UsageRow label="Projects" used={usage.projects} limit={MAX_PROJECTS} />
          <UsageRow
            label="Website chat messages this month"
            used={usage.messages}
            limit={MONTHLY_WIDGET_MESSAGES}
          />
        </>
      )}
    </div>
  );
}

function AppsSection() {
  const router = useRouter();
  return (
    <div className={card}>
      <h2 className="mb-1 font-semibold">Connected apps</h2>
      <p className="mb-3 text-sm text-white/60">
        Connecting apps like Google Drive and Notion is coming soon. You can
        tell us which ones you want first.
      </p>
      <button onClick={() => router.push("/?apps=1")} className={primaryBtn}>
        Browse apps
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState<Section>("general");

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

  if (!ready) return <div className="min-h-dvh bg-neutral-900" />;
  if (!session) return <AuthForm />;

  return (
    <div className="min-h-dvh bg-neutral-900 text-white">
      <header className="border-b border-white/10 bg-[#5c0d0d]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            Back to Zinttech AI
          </Link>
          <span className="text-lg font-bold">Settings</span>
          <Link href="/plans" className="text-sm text-white/80 hover:text-white">
            Plans
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="md:flex md:gap-8">
          <nav className="mb-6 flex gap-2 overflow-x-auto md:mb-0 md:w-56 md:shrink-0 md:flex-col md:gap-1">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-left text-sm ${
                  section === s.id
                    ? "bg-white/15"
                    : "text-white/60 hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>

          <main className="min-w-0 flex-1">
            {section === "general" && <GeneralSection session={session} />}
            {section === "personalization" && (
              <PersonalizationSection userId={session.user.id} />
            )}
            {section === "data" && <DataSection session={session} />}
            {section === "plan" && <PlanSection />}
            {section === "apps" && <AppsSection />}
          </main>
        </div>

        <SiteFooter />
      </div>
    </div>
  );
}
"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const APPS = [
  { id: "Google Drive", desc: "Use your documents and files in chats and projects.", color: "#1a73e8" },
  { id: "Gmail", desc: "Draft replies and summarize emails.", color: "#d93025" },
  { id: "Google Calendar", desc: "Plan your day and schedule meetings.", color: "#188038" },
  { id: "Notion", desc: "Pull notes and pages into your projects.", color: "#444444" },
  { id: "Slack", desc: "Chat with your agents inside Slack.", color: "#7c3aed" },
  { id: "GitHub", desc: "Work with your code and repositories.", color: "#24292f" },
  { id: "Canva", desc: "Turn ideas into designs.", color: "#0e9aa7" },
  { id: "Dropbox", desc: "Bring in files stored in Dropbox.", color: "#0061ff" },
  { id: "OneDrive", desc: "Use files from Microsoft OneDrive.", color: "#0078d4" },
  { id: "WhatsApp Business", desc: "Let an agent answer customers on WhatsApp.", color: "#16a34a" },
  { id: "Stripe", desc: "Share payment links from your agents.", color: "#635bff" },
  { id: "Paystack", desc: "Share payment links from your agents.", color: "#0ba4db" },
];

export default function AppsPanel({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [requested, setRequested] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase
      .from("app_interest")
      .select("app")
      .then(({ data }) => {
        setRequested((data ?? []).map((r) => r.app as string));
      });
  }, []);

  async function request(app: string) {
    setMessage("");
    const { error } = await supabase.from("app_interest").insert({ app });
    if (error && error.code !== "23505") {
      setMessage(error.message);
      return;
    }
    setRequested((r) => (r.includes(app) ? r : [...r, app]));
  }

  const q = search.trim().toLowerCase();
  const shown = APPS.filter(
    (a) =>
      !q || a.id.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Connected apps</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            Close
          </button>
        </div>
        <p className="mb-4 text-sm text-white/60">
          Connecting apps is coming soon. Tap Request on the ones you want
          first, and we will build the most requested ones first.
        </p>

        <input
          className="mb-4 w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none"
          placeholder="Search apps..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {shown.length === 0 && (
          <p className="text-sm text-white/50">No apps match your search.</p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((a) => {
            const done = requested.includes(a.id);
            return (
              <div
                key={a.id}
                className="flex items-start gap-3 rounded-xl bg-neutral-900 p-4"
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-bold"
                  style={{ background: a.color }}
                >
                  {a.id[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{a.id}</div>
                  <p className="mt-0.5 text-xs text-white/60">{a.desc}</p>
                  <button
                    onClick={() => request(a.id)}
                    disabled={done}
                    className="mt-2 rounded-lg bg-white/10 px-3 py-1 text-xs hover:bg-white/20 disabled:opacity-60"
                  >
                    {done ? "Requested" : "Request"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}
      </div>
    </div>
  );
}
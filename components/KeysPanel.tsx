"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { MAX_API_KEYS, type Agent } from "../lib/types";

type KeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  allowed_domains: string[];
  created_at: string;
  last_used_at: string | null;
};

async function sha256Hex(text: string) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return (
    "zk_live_" +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}

function cleanDomain(d: string) {
  return d
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

type Props = { userId: string; agent: Agent; onClose: () => void };

export default function KeysPanel({ userId, agent, onClose }: Props) {
  const [keys, setKeys] = useState<KeyRow[]>([]);
  const [name, setName] = useState("My website");
  const [domains, setDomains] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [newKey, setNewKey] = useState("");
  const [copied, setCopied] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("api_keys")
      .select("id, name, key_prefix, allowed_domains, created_at, last_used_at")
      .eq("agent_id", agent.id)
      .order("created_at", { ascending: false });
    setKeys((data ?? []) as KeyRow[]);
  }, [agent.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function create() {
    setBusy(true);
    setMessage("");
    setNewKey("");
    try {
      const key = generateKey();
      const hash = await sha256Hex(key);
      const list = domains.split(",").map(cleanDomain).filter(Boolean);
      const { error } = await supabase.from("api_keys").insert({
        user_id: userId,
        agent_id: agent.id,
        name: name.trim() || "My website",
        key_hash: hash,
        key_prefix: key.slice(0, 12),
        allowed_domains: list,
      });
      if (error) setMessage(error.message);
      else {
        setNewKey(key);
        await load();
      }
    } catch {
      setMessage("Could not create the key in this browser. Try again on https or localhost.");
    }
    setBusy(false);
  }

  async function remove(k: KeyRow) {
    if (
      !window.confirm(
        `Delete the key "${k.name}"? Any website using it will stop working.`
      )
    )
      return;
    const { error } = await supabase.from("api_keys").delete().eq("id", k.id);
    if (error) setMessage(error.message);
    else await load();
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // clipboard not available
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const snippet = `<script src="${origin}/widget.js" data-key="${newKey}" defer></script>`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Website chat</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            Close
          </button>
        </div>
        <p className="mb-5 text-sm text-white/60">
          Put <span className="text-white">{agent.name}</span> on your website.
          Your plan allows {MAX_API_KEYS} API keys in total.
        </p>

        {newKey && (
          <div className="mb-5 rounded-xl bg-neutral-900 p-4">
            <p className="mb-2 text-sm font-semibold text-amber-300">
              Copy your key now. You will not be able to see it again.
            </p>
            <div className="mb-3 break-all rounded-lg bg-neutral-700 p-2 text-xs">
              {newKey}
            </div>
            <button
              onClick={() => copy(newKey, "key")}
              className="mb-4 rounded-lg bg-white/15 px-3 py-1.5 text-sm hover:bg-white/25"
            >
              {copied === "key" ? "Copied" : "Copy key"}
            </button>

            <p className="mb-2 text-sm text-white/70">
              Paste this just before the closing &lt;/body&gt; tag of your
              website:
            </p>
            <div className="mb-3 break-all rounded-lg bg-neutral-700 p-2 text-xs">
              {snippet}
            </div>
            <button
              onClick={() => copy(snippet, "snippet")}
              className="rounded-lg bg-white/15 px-3 py-1.5 text-sm hover:bg-white/25"
            >
              {copied === "snippet" ? "Copied" : "Copy snippet"}
            </button>
          </div>
        )}

        <div className="mb-5 space-y-3 rounded-xl bg-neutral-900 p-4">
          <h3 className="text-sm font-semibold">Create a new key</h3>
          <input
            className="w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Key name, for example My website"
          />
          <input
            className="w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none"
            value={domains}
            onChange={(e) => setDomains(e.target.value)}
            placeholder="Allowed websites, e.g. mybakery.com, www.mybakery.com"
          />
          <p className="text-xs text-white/50">
            Only these websites will be able to use the key. Leave it empty
            while testing, but fill it in before going live.
          </p>
          <button
            onClick={create}
            disabled={busy}
            className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create key"}
          </button>
        </div>

        <h3 className="mb-2 text-sm font-semibold text-white/70">
          Keys for this agent
        </h3>
        {keys.length === 0 && (
          <p className="text-sm text-white/50">No keys yet.</p>
        )}
        <div className="space-y-2">
          {keys.map((k) => (
            <div
              key={k.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-neutral-900 p-3"
            >
              <div className="min-w-0 text-sm">
                <div className="truncate font-semibold">{k.name}</div>
                <div className="text-xs text-white/50">
                  {k.key_prefix}... ·{" "}
                  {k.allowed_domains.length > 0
                    ? k.allowed_domains.join(", ")
                    : "Any website"}
                </div>
                <div className="text-xs text-white/40">
                  Created {new Date(k.created_at).toLocaleDateString()} ·{" "}
                  {k.last_used_at
                    ? `Last used ${new Date(k.last_used_at).toLocaleDateString()}`
                    : "Never used"}
                </div>
              </div>
              <button
                onClick={() => remove(k)}
                className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-red-300 hover:bg-white/10"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}
      </div>
    </div>
  );
}
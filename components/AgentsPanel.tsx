"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { MAX_AGENTS, type Agent } from "../lib/types";

type Props = {
  userId: string;
  agents: Agent[];
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  onChat: (agent: Agent) => void;
  onKeys: (agent: Agent) => void;
};

type Draft = {
  id?: string;
  name: string;
  assistant_name: string;
  business_name: string;
  greeting: string;
  description: string;
  instructions: string;
  knowledge: string;
  visibility: "public" | "private";
};

const blank: Draft = {
  name: "",
  assistant_name: "",
  business_name: "",
  greeting: "",
  description: "",
  instructions: "",
  knowledge: "",
  visibility: "private",
};

const field =
  "w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none";

export default function AgentsPanel({
  userId,
  agents,
  onClose,
  onChanged,
  onChat,
  onKeys,
}: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) {
      setMessage("Give your agent a name.");
      return;
    }
    if (!draft.instructions.trim()) {
      setMessage("Tell your agent what it should do.");
      return;
    }
    setBusy(true);
    setMessage("");
    const fields = {
      name: draft.name.trim(),
      assistant_name: draft.assistant_name.trim(),
      business_name: draft.business_name.trim(),
      greeting: draft.greeting.trim(),
      description: draft.description.trim(),
      instructions: draft.instructions,
      knowledge: draft.knowledge,
      visibility: draft.visibility,
      updated_at: new Date().toISOString(),
    };
    const { error } = draft.id
      ? await supabase.from("agents").update(fields).eq("id", draft.id)
      : await supabase.from("agents").insert({ user_id: userId, ...fields });
    if (error) {
      setMessage(error.message);
    } else {
      await onChanged();
      setDraft(null);
    }
    setBusy(false);
  }

  async function remove(agent: Agent) {
    if (
      !window.confirm(
        `Delete "${agent.name}"? Chats with it will stay but become normal chats.`
      )
    )
      return;
    const { error } = await supabase.from("agents").delete().eq("id", agent.id);
    if (error) setMessage(error.message);
    else {
      setMessage("");
      await onChanged();
    }
  }

  const atLimit = agents.length >= MAX_AGENTS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {draft ? (draft.id ? "Edit agent" : "Create agent") : "My agents"}
          </h2>
          <button
            onClick={draft ? () => setDraft(null) : onClose}
            className="text-white/60 hover:text-white"
          >
            {draft ? "Back" : "Close"}
          </button>
        </div>

        {!draft && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-white/60">
                {agents.length} of {MAX_AGENTS} agents used
              </span>
              <button
                onClick={() => {
                  setMessage("");
                  setDraft(blank);
                }}
                disabled={atLimit}
                className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-40"
              >
                + Create agent
              </button>
            </div>

            {agents.length === 0 && (
              <p className="rounded-lg bg-neutral-900 p-4 text-sm text-white/60">
                You have no agents yet. An agent is an AI that knows your
                business and talks to your customers the way you tell it to.
              </p>
            )}

            <div className="space-y-3">
              {agents.map((a) => (
                <div key={a.id} className="rounded-xl bg-neutral-900 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate font-semibold">{a.name}</div>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/70">
                      {a.visibility === "public" ? "Public" : "Private"}
                    </span>
                  </div>
                  {a.assistant_name && (
                    <p className="mt-1 text-xs text-white/50">
                      Introduces itself as {a.assistant_name}
                      {a.business_name ? ` for ${a.business_name}` : ""}
                    </p>
                  )}
                  {a.description && (
                    <p className="mt-1 text-sm text-white/60">{a.description}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    <button
                      onClick={() => onChat(a)}
                      className="rounded-lg bg-white/15 px-3 py-1.5 hover:bg-white/25"
                    >
                      Chat
                    </button>
                    <button
                      onClick={() => onKeys(a)}
                      className="rounded-lg px-3 py-1.5 text-white/70 hover:bg-white/10"
                    >
                      Website chat
                    </button>
                    <button
                      onClick={() => {
                        setMessage("");
                        setDraft({
                          id: a.id,
                          name: a.name,
                          assistant_name: a.assistant_name ?? "",
                          business_name: a.business_name ?? "",
                          greeting: a.greeting ?? "",
                          description: a.description ?? "",
                          instructions: a.instructions ?? "",
                          knowledge: a.knowledge ?? "",
                          visibility: a.visibility,
                        });
                      }}
                      className="rounded-lg px-3 py-1.5 text-white/70 hover:bg-white/10"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(a)}
                      className="rounded-lg px-3 py-1.5 text-red-300 hover:bg-white/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {draft && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-white/70">
                Agent name (shown in your list and the Marketplace)
              </label>
              <input
                className={field}
                maxLength={60}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Ada's Bakery Assistant"
              />
            </div>

            <div className="rounded-xl bg-neutral-900 p-4">
              <h3 className="mb-3 text-sm font-semibold">
                How it introduces itself
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm text-white/70">
                    Assistant name
                  </label>
                  <input
                    className={field}
                    maxLength={40}
                    value={draft.assistant_name}
                    onChange={(e) =>
                      setDraft({ ...draft, assistant_name: e.target.value })
                    }
                    placeholder="Zura"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-white/70">
                    Business or organization name
                  </label>
                  <input
                    className={field}
                    maxLength={80}
                    value={draft.business_name}
                    onChange={(e) =>
                      setDraft({ ...draft, business_name: e.target.value })
                    }
                    placeholder="Ada's Bakery"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-white/70">
                    Greeting (optional)
                  </label>
                  <textarea
                    className={`${field} h-20 resize-none md:text-sm`}
                    maxLength={300}
                    value={draft.greeting}
                    onChange={(e) =>
                      setDraft({ ...draft, greeting: e.target.value })
                    }
                    placeholder="Leave empty for: Hi! I'm Zura, the AI assistant for Ada's Bakery. How can I help you today?"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm text-white/70">
                Short description
              </label>
              <input
                className={field}
                maxLength={200}
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
                placeholder="Answers customer questions and takes cake orders"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-white/70">
                Instructions: what should this agent do?
              </label>
              <textarea
                className={`${field} h-32 resize-none md:text-sm`}
                maxLength={4000}
                value={draft.instructions}
                onChange={(e) =>
                  setDraft({ ...draft, instructions: e.target.value })
                }
                placeholder="Be friendly and brief. Help customers choose cakes and collect their order details. When they are ready to pay, send them the payment link."
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-white/70">
                Knowledge: facts the agent should know
              </label>
              <textarea
                className={`${field} h-40 resize-none md:text-sm`}
                maxLength={12000}
                value={draft.knowledge}
                onChange={(e) =>
                  setDraft({ ...draft, knowledge: e.target.value })
                }
                placeholder="Prices, opening hours, delivery areas, FAQs, your payment link, how to contact you..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Visibility
              </label>
              <div className="flex gap-2">
                {(["private", "public"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setDraft({ ...draft, visibility: v })}
                    className={`rounded-lg px-4 py-2 text-sm ${
                      draft.visibility === v
                        ? "bg-[#7a1212]"
                        : "bg-neutral-700 hover:bg-neutral-600"
                    }`}
                  >
                    {v === "private" ? "Private" : "Public"}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-white/50">
                {draft.visibility === "private"
                  ? "Only you can see and use this agent."
                  : "Public agents appear in the Marketplace with your name and organization. People can try them. Your instructions and knowledge are not shown, but the AI reads them, so a determined person may get it to repeat them. Never put passwords, private numbers or other secrets in a public agent. To publish, add your name and organization in Profile first."}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDraft(null)}
                className="rounded-lg px-4 py-2 text-sm text-white/70 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={busy}
                className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-50"
              >
                {busy ? "Saving..." : "Save agent"}
              </button>
            </div>
          </div>
        )}

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}
      </div>
    </div>
  );
}
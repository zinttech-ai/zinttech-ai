"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { MAX_PROJECTS, type Project } from "../lib/types";
import type { Conversation } from "./Sidebar";

type Props = {
  userId: string;
  projects: Project[];
  conversations: Conversation[];
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  onNewChat: (project: Project) => void;
  onOpenChat: (id: string) => void;
};

type Draft = {
  id?: string;
  name: string;
  description: string;
  instructions: string;
  knowledge: string;
};

const blank: Draft = { name: "", description: "", instructions: "", knowledge: "" };
const MAX_NOTES = 20000;

export default function ProjectsPanel({
  userId,
  projects,
  conversations,
  onClose,
  onChanged,
  onNewChat,
  onOpenChat,
}: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function addFile(file: File) {
    if (!draft) return;
    setMessage("");
    if (file.size > 500 * 1024) {
      setMessage("That file is too large. Please use a text file under 500 KB.");
      return;
    }
    try {
      const text = await file.text();
      const combined = `${draft.knowledge}${draft.knowledge ? "\n\n" : ""}--- ${file.name} ---\n${text}`;
      if (combined.length > MAX_NOTES) {
        setDraft({ ...draft, knowledge: combined.slice(0, MAX_NOTES) });
        setMessage(
          "The file was too long, so it was cut to fit the 20,000 character limit."
        );
      } else {
        setDraft({ ...draft, knowledge: combined });
      }
    } catch {
      setMessage("Could not read that file.");
    }
  }

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) {
      setMessage("Give your project a name.");
      return;
    }
    setBusy(true);
    setMessage("");
    const fields = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      instructions: draft.instructions,
      knowledge: draft.knowledge,
      updated_at: new Date().toISOString(),
    };
    const { error } = draft.id
      ? await supabase.from("projects").update(fields).eq("id", draft.id)
      : await supabase.from("projects").insert({ user_id: userId, ...fields });
    if (error) {
      setMessage(error.message);
    } else {
      await onChanged();
      setDraft(null);
    }
    setBusy(false);
  }

  async function remove(p: Project) {
    if (
      !window.confirm(
        `Delete "${p.name}"? Its chats will stay, but they will no longer be part of a project.`
      )
    )
      return;
    const { error } = await supabase.from("projects").delete().eq("id", p.id);
    if (error) setMessage(error.message);
    else {
      setMessage("");
      await onChanged();
    }
  }

  const atLimit = projects.length >= MAX_PROJECTS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {draft ? (draft.id ? "Edit project" : "New project") : "Projects"}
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
                {projects.length} of {MAX_PROJECTS} projects used
              </span>
              <button
                onClick={() => {
                  setMessage("");
                  setDraft(blank);
                }}
                disabled={atLimit}
                className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-40"
              >
                + New project
              </button>
            </div>

            {projects.length === 0 && (
              <p className="rounded-lg bg-neutral-900 p-4 text-sm text-white/60">
                A project keeps related chats together, with its own
                instructions and notes that the AI uses every time you chat
                inside it.
              </p>
            )}

            <div className="space-y-3">
              {projects.map((p) => {
                const chats = conversations.filter((c) => c.project_id === p.id);
                return (
                  <div key={p.id} className="rounded-xl bg-neutral-900 p-4">
                    <div className="truncate font-semibold">{p.name}</div>
                    {p.description && (
                      <p className="mt-1 text-sm text-white/60">
                        {p.description}
                      </p>
                    )}

                    {chats.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <div className="text-xs uppercase text-white/40">
                          Recent chats
                        </div>
                        {chats.slice(0, 5).map((c) => (
                          <button
                            key={c.id}
                            onClick={() => onOpenChat(c.id)}
                            className="block w-full truncate rounded-lg px-2 py-1 text-left text-sm text-white/80 hover:bg-white/10"
                          >
                            {c.title}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex gap-2 text-sm">
                      <button
                        onClick={() => onNewChat(p)}
                        className="rounded-lg bg-white/15 px-3 py-1.5 hover:bg-white/25"
                      >
                        New chat
                      </button>
                      <button
                        onClick={() => {
                          setMessage("");
                          setDraft({
                            id: p.id,
                            name: p.name,
                            description: p.description ?? "",
                            instructions: p.instructions ?? "",
                            knowledge: p.knowledge ?? "",
                          });
                        }}
                        className="rounded-lg px-3 py-1.5 text-white/70 hover:bg-white/10"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => remove(p)}
                        className="rounded-lg px-3 py-1.5 text-red-300 hover:bg-white/10"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {draft && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-white/70">Name</label>
              <input
                className="w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none"
                maxLength={60}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Bakery marketing"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-white/70">
                Short description
              </label>
              <input
                className="w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none"
                maxLength={200}
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
                placeholder="Posts, promos and customer messages for my bakery"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-white/70">
                Instructions for the AI in this project
              </label>
              <textarea
                className="h-28 w-full resize-none rounded-lg bg-neutral-700 p-3 text-base outline-none md:text-sm"
                maxLength={4000}
                value={draft.instructions}
                onChange={(e) =>
                  setDraft({ ...draft, instructions: e.target.value })
                }
                placeholder="Write in a warm, simple style. Keep posts under 80 words. Always mention that we deliver on weekends."
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-sm text-white/70">
                  Notes and reference material
                </label>
                <span className="text-xs text-white/40">
                  {draft.knowledge.length}/{MAX_NOTES}
                </span>
              </div>
              <textarea
                className="h-40 w-full resize-none rounded-lg bg-neutral-700 p-3 text-base outline-none md:text-sm"
                maxLength={MAX_NOTES}
                value={draft.knowledge}
                onChange={(e) =>
                  setDraft({ ...draft, knowledge: e.target.value })
                }
                placeholder="Paste anything the AI should know: product list, brand voice, research notes, a draft..."
              />
              <label className="mt-2 inline-block cursor-pointer rounded-lg bg-neutral-700 px-3 py-1.5 text-sm hover:bg-neutral-600">
                Add a text file
                <input
                  type="file"
                  accept=".txt,.md,.csv,.json,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) addFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="mt-1 text-xs text-white/40">
                Supports .txt, .md, .csv and .json files. PDF and Word files
                are not supported yet.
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
                {busy ? "Saving..." : "Save project"}
              </button>
            </div>
          </div>
        )}

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}
      </div>
    </div>
  );
}
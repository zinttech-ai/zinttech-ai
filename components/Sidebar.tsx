"use client";
import { useState } from "react";
import Link from "next/link";
import type { Profile } from "../lib/types";
import Avatar from "./Avatar";

export type Conversation = {
  id: string;
  title: string;
  agent_id?: string | null;
  project_id?: string | null;
};

type Props = {
  open: boolean;
  conversations: Conversation[];
  projectNames: Record<string, string>;
  activeId: string | null;
  search: string;
  email: string;
  profile: Profile;
  onSearch: (q: string) => void;
  onClose: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onOpenAgents: () => void;
  onOpenProjects: () => void;
  onOpenMarketplace: () => void;
  onOpenApps: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
};

function AppsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.8" />
      <rect x="14" y="14" width="7" height="7" rx="1.8" />
    </svg>
  );
}

export default function Sidebar({
  open,
  conversations,
  projectNames,
  activeId,
  search,
  email,
  profile,
  onSearch,
  onClose,
  onNewChat,
  onSelect,
  onOpenAgents,
  onOpenProjects,
  onOpenMarketplace,
  onOpenApps,
  onOpenProfile,
  onOpenSettings,
  onSignOut,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const name = profile.display_name || email;
  const itemClass =
    "w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10";
  const navClass = "w-full rounded-lg px-3 py-2 text-left hover:bg-white/15";

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col bg-[#5c0d0d] p-3 text-white transition-all duration-200 md:static md:w-64 md:max-w-none ${
          open ? "translate-x-0" : "-translate-x-full md:-ml-64 md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-2 py-3">
          <span className="text-xl font-bold">Zinttech AI</span>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 md:hidden"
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
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <button
          onClick={onNewChat}
          className="mb-3 rounded-lg bg-white/15 px-3 py-2 text-left hover:bg-white/25"
        >
          + New chat
        </button>

        <input
          className="mb-3 w-full rounded-lg bg-white/10 px-3 py-2 text-base outline-none placeholder:text-white/50 md:text-sm"
          placeholder="Search chats..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />

        <nav className="space-y-1">
          <button onClick={onOpenProjects} className={navClass}>
            Projects
          </button>
          <button onClick={onOpenAgents} className={navClass}>
            Agents
          </button>
          <button onClick={onOpenMarketplace} className={navClass}>
            Marketplace
          </button>
          <button
            onClick={onOpenApps}
            className={`${navClass} flex items-center gap-2`}
          >
            <AppsIcon />
            Connected apps
          </button>
        </nav>

        <div className="mt-6 px-2 text-xs uppercase text-white/50">
          {search.trim() ? "Search results" : "Recent chats"}
        </div>
        <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
          {conversations.length === 0 && (
            <div className="px-2 text-sm text-white/50">
              {search.trim() ? "No matching chats" : "No chats yet"}
            </div>
          )}
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/15 ${
                c.id === activeId ? "bg-white/20" : ""
              }`}
            >
              <div className="truncate">{c.title}</div>
              {c.project_id && projectNames[c.project_id] && (
                <div className="truncate text-xs text-white/50">
                  {projectNames[c.project_id]}
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="relative border-t border-white/20 pt-3">
          {menuOpen && (
            <div className="absolute bottom-16 left-0 right-0 rounded-xl bg-neutral-900 p-1 shadow-lg">
              <button
                className={itemClass}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile();
                }}
              >
                Profile
              </button>
              <button
                className={itemClass}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSettings();
                }}
              >
                Settings
              </button>
              <button className={itemClass} onClick={onSignOut}>
                Sign out
              </button>
              <div className="flex gap-3 px-3 py-2 text-xs text-white/50">
                <Link href="/privacy" target="_blank" className="hover:text-white">
                  Privacy
                </Link>
                <Link href="/terms" target="_blank" className="hover:text-white">
                  Terms
                </Link>
                <Link href="/guidelines" target="_blank" className="hover:text-white">
                  Guidelines
                </Link>
              </div>
            </div>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/10"
          >
            <Avatar url={profile.avatar_url} name={name} />
            <div className="min-w-0">
              <div className="truncate text-sm">{name}</div>
              <div className="text-xs text-white/50">Free plan</div>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
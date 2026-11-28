"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import { safeUrl } from "../../lib/url";
import AuthForm from "../../components/AuthForm";
import ReportModal from "../../components/ReportModal";
import SiteFooter from "../../components/SiteFooter";

type Listing = {
  id: string;
  name: string;
  description: string | null;
  creator_name: string;
  organization_name: string;
  organization_website: string | null;
};

export default function MarketplacePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reporting, setReporting] = useState<Listing | null>(null);
  const [copied, setCopied] = useState("");
  const userId = session?.user.id;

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

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("marketplace_agents")
      .select(
        "id, name, description, creator_name, organization_name, organization_website"
      )
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setItems((data ?? []) as Listing[]);
        setLoading(false);
      });
  }, [userId]);

  async function copyLink(id: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?agent=${id}`);
      setCopied(id);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // clipboard not available
    }
  }

  if (!ready) return <div className="min-h-dvh bg-neutral-900" />;
  if (!session) return <AuthForm />;

  const q = search.trim().toLowerCase();
  const shown = items.filter(
    (i) =>
      !q ||
      i.name.toLowerCase().includes(q) ||
      (i.description ?? "").toLowerCase().includes(q) ||
      i.organization_name.toLowerCase().includes(q) ||
      i.creator_name.toLowerCase().includes(q)
  );

  return (
    <div className="min-h-dvh bg-neutral-900 text-white">
      <header className="border-b border-white/10 bg-[#5c0d0d]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            Back to Zinttech AI
          </Link>
          <span className="text-lg font-bold">Marketplace</span>
                    <Link href="/plans" className="text-sm text-white/80 hover:text-white">
            Plans
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold md:text-3xl">Discover AI agents</h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Agents built by businesses and creators. Try any of them for free. If
          you like one, visit the organization&apos;s website to contact the
          owner.
        </p>

        <input
          className="mb-6 mt-6 w-full rounded-xl bg-neutral-800 px-4 py-3 text-base outline-none md:max-w-md"
          placeholder="Search agents or organizations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading && <p className="text-white/50">Loading...</p>}
        {error && <p className="text-red-300">{error}</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="rounded-xl bg-neutral-800 p-5 text-white/60">
            {items.length === 0
              ? "No public agents yet. Be the first: make one of your agents public."
              : "No agents match your search."}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => {
            const url = safeUrl(i.organization_website);
            return (
              <div
                key={i.id}
                className="flex flex-col rounded-2xl bg-neutral-800 p-5"
              >
                <div className="text-lg font-semibold">{i.name}</div>
                {i.description && (
                  <p className="mt-2 flex-1 text-sm text-white/70">
                    {i.description}
                  </p>
                )}
                <p className="mt-3 text-xs text-white/50">
                  By {i.creator_name} ·{" "}
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-300 underline"
                    >
                      {i.organization_name}
                    </a>
                  ) : (
                    i.organization_name
                  )}
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Link
                    href={`/?agent=${i.id}`}
                    className="rounded-lg bg-[#7a1212] px-4 py-1.5 text-sm font-semibold hover:bg-[#931818]"
                  >
                    Try it
                  </Link>
                  <button
                    onClick={() => copyLink(i.id)}
                    className="text-sm text-white/50 hover:text-white"
                  >
                    {copied === i.id ? "Copied" : "Copy link"}
                  </button>
                  <button
                    onClick={() => setReporting(i)}
                    className="text-sm text-white/50 hover:text-white"
                  >
                    Report
                  </button>
                </div>
              </div>
            );
          })}
        </div>

                <SiteFooter />
      </main>

      {reporting && (
        <ReportModal
          agentId={reporting.id}
          agentName={reporting.name}
          onClose={() => setReporting(null)}
        />
      )}
    </div>
  );
}
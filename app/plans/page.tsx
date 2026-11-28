import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";
import {
  MAX_AGENTS,
  MAX_API_KEYS,
  MAX_PROJECTS,
  MONTHLY_WIDGET_MESSAGES,
} from "../../lib/types";

export const metadata = { title: "Plans | Zinttech AI" };

const coming = [
  { name: "Pro", note: "For individuals and creators who need more." },
  { name: "Business", note: "For teams and growing businesses." },
  { name: "Enterprise", note: "For large organizations with custom needs." },
];

export default function PlansPage() {
  return (
    <div className="min-h-dvh bg-neutral-900 text-white">
      <header className="border-b border-white/10 bg-[#5c0d0d]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            Back to Zinttech AI
          </Link>
          <span className="text-lg font-bold">Plans</span>
          <Link
            href="/marketplace"
            className="text-sm text-white/80 hover:text-white"
          >
            Marketplace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold md:text-3xl">Plans</h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Start free. More plans with higher limits are coming soon, and
          prices will be shown here before anything is charged.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#7a1212] bg-neutral-800 p-5">
            <div className="text-lg font-semibold">Free</div>
            <div className="mt-1 text-sm text-white/50">Available now</div>
            <ul className="mt-4 space-y-2 text-sm text-white/80">
              <li>{MAX_AGENTS} agents</li>
              <li>{MAX_API_KEYS} API keys</li>
              <li>{MAX_PROJECTS} projects</li>
              <li>{MONTHLY_WIDGET_MESSAGES} website chat messages a month</li>
              <li>Voice notes and chat history</li>
            </ul>
          </div>

          {coming.map((c) => (
            <div key={c.name} className="rounded-2xl bg-neutral-800 p-5">
              <div className="text-lg font-semibold">{c.name}</div>
              <div className="mt-1 text-sm text-white/50">Coming soon</div>
              <p className="mt-4 text-sm text-white/70">{c.note}</p>
              <p className="mt-2 text-sm text-white/40">
                Limits and pricing will be announced.
              </p>
            </div>
          ))}
        </div>

        <SiteFooter />
      </main>
    </div>
  );
}
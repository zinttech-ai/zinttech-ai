import Link from "next/link";
import { LEGAL } from "../lib/legal";
import SiteFooter from "./SiteFooter";

export default function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-neutral-900 px-4 py-10 text-white">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-white/60 hover:text-white">
          Back to Zinttech AI
        </Link>
        <h1 className="mb-1 mt-6 text-3xl font-bold">{title}</h1>
        <p className="mb-8 text-sm text-white/50">
          Last updated: {LEGAL.updated}
        </p>

        <div className="space-y-4 leading-relaxed text-white/80 [&_a]:text-red-300 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
          {children}
        </div>

        <SiteFooter />
      </div>
    </div>
  );
}
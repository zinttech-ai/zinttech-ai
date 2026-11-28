"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LEGAL } from "../lib/legal";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function SiteFooter() {
  const [year, setYear] = useState(LEGAL.startYear);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/40 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-4">
        <Link href="/privacy" className="hover:text-white">
          Privacy
        </Link>
        <Link href="/terms" className="hover:text-white">
          Terms
        </Link>
        <Link href="/guidelines" className="hover:text-white">
          Guidelines
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <span>
          © {year} {LEGAL.company}. All rights reserved.
        </span>
        {LEGAL.x && (
          <a
            href={LEGAL.x}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow us on X"
            className="hover:text-white"
          >
            <XIcon />
          </a>
        )}
        {LEGAL.linkedin && (
          <a
            href={LEGAL.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow us on LinkedIn"
            className="hover:text-white"
          >
            <LinkedInIcon />
          </a>
        )}
      </div>
    </footer>
  );
}
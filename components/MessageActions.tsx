"use client";
import { useState } from "react";
import type { Rating } from "../lib/types";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type Props = {
  text: string;
  rating?: Rating;
  canRate: boolean;
  canRegenerate: boolean;
  onRate: (r: Rating) => void;
  onRegenerate: () => void;
  onExport: () => void;
};

export default function MessageActions({
  text,
  rating,
  canRate,
  canRegenerate,
  onRate,
  onRegenerate,
  onExport,
}: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard not available
    }
  }

  const base = "rounded-lg p-2 hover:bg-white/10 hover:text-white";
  const idle = "text-white/50";
  const on = "bg-white/15 text-white";

  return (
    <div className="mt-1 flex items-center gap-1 px-1">
      <button onClick={copy} title="Copy" className={`${base} ${idle}`}>
        {copied ? (
          <span className="px-1 text-xs">Copied</span>
        ) : (
          <Icon>
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </Icon>
        )}
      </button>

      {canRate && (
        <>
          <button
            onClick={() => onRate("like")}
            title="Good response"
            className={`${base} ${rating === "like" ? on : idle}`}
          >
            <Icon>
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </Icon>
          </button>
          <button
            onClick={() => onRate("dislike")}
            title="Bad response"
            className={`${base} ${rating === "dislike" ? on : idle}`}
          >
            <Icon>
              <path d="M17 14V2" />
              <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </Icon>
          </button>
        </>
      )}

      <button
        onClick={onExport}
        title="Save this reply as PDF"
        className={`${base} ${idle}`}
      >
        <Icon>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M7 10l5 5 5-5" />
          <path d="M12 15V3" />
        </Icon>
      </button>

      {canRegenerate && (
        <button
          onClick={onRegenerate}
          title="Try again"
          className={`${base} ${idle}`}
        >
          <Icon>
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </Icon>
        </button>
      )}
    </div>
  );
}
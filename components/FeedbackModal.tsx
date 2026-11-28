"use client";
import { useState } from "react";
import type { Rating } from "../lib/types";

const REASONS: Record<Rating, string[]> = {
  like: ["Accurate", "Helpful", "Clear and well written", "Other"],
  dislike: [
    "Inaccurate",
    "Not helpful",
    "Harmful or unsafe",
    "Too long or too short",
    "Other",
  ],
};

type Props = {
  rating: Rating;
  onClose: () => void;
  onSubmit: (reason: string, comment: string) => Promise<void>;
};

export default function FeedbackModal({ rating, onClose, onSubmit }: Props) {
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    await onSubmit(reason, comment);
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-neutral-800 p-6 text-white">
        <h2 className="mb-1 text-lg font-semibold">
          {rating === "like" ? "What did you like?" : "What went wrong?"}
        </h2>
        <p className="mb-4 text-sm text-white/60">
          Your feedback helps us make Zinttech AI better.
        </p>

        <div className="mb-4 flex flex-wrap gap-2">
          {REASONS[rating].map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`rounded-full px-3 py-1 text-sm ${
                reason === r
                  ? "bg-[#7a1212]"
                  : "bg-neutral-700 hover:bg-neutral-600"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <textarea
          className="mb-4 h-24 w-full resize-none rounded-lg bg-neutral-700 p-3 text-sm outline-none"
          placeholder="Tell us more (optional)"
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-50"
          >
            {busy ? "Sending..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
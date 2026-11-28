"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";

const REASONS = [
  "Scam or fraud",
  "Impersonation",
  "Harmful or dangerous content",
  "Hateful or abusive",
  "Sexual content",
  "Spam or misleading",
  "Other",
];

type Props = { agentId: string; agentName: string; onClose: () => void };

export default function ReportModal({ agentId, agentName, onClose }: Props) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function submit() {
    if (!reason) {
      setMessage("Please choose a reason.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase
      .from("reports")
      .insert({ agent_id: agentId, reason, details: details.trim() });
    if (error) {
      setMessage(
        error.code === "23505"
          ? "You have already reported this agent. Thank you."
          : error.message
      );
    } else {
      setDone(true);
    }
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        {done ? (
          <>
            <h2 className="mb-2 text-lg font-semibold">Thank you</h2>
            <p className="mb-5 text-sm text-white/70">
              We received your report and will review it.
            </p>
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818]"
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="mb-1 text-lg font-semibold">Report agent</h2>
            <p className="mb-4 truncate text-sm text-white/60">{agentName}</p>

            <div className="mb-4 flex flex-wrap gap-2">
              {REASONS.map((r) => (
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
              className="mb-4 h-24 w-full resize-none rounded-lg bg-neutral-700 p-3 text-base outline-none md:text-sm"
              placeholder="What happened? (optional)"
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />

            {message && <p className="mb-3 text-sm text-red-300">{message}</p>}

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
                {busy ? "Sending..." : "Submit report"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
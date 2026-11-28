"use client";
import { useState } from "react";

type Props = { onPdf: () => void; onText: () => void };

export default function ExportMenu({ onPdf, onText }: Props) {
  const [open, setOpen] = useState(false);
  const item = "w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10";

  return (
    <div className="relative ml-auto">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-lg px-3 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white"
      >
        Export
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-52 rounded-xl bg-neutral-800 p-1 shadow-lg">
            <button
              className={item}
              onClick={() => {
                setOpen(false);
                onPdf();
              }}
            >
              Save as PDF
            </button>
            <button
              className={item}
              onClick={() => {
                setOpen(false);
                onText();
              }}
            >
              Download as text
            </button>
          </div>
        </>
      )}
    </div>
  );
}
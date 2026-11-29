"use client";
import { useEffect, useState } from "react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallButton({
  className = "rounded-xl border border-white/20 px-6 py-3 font-semibold hover:bg-white/10",
  label = "Install on desktop",
}: {
  className?: string;
  label?: string;
}) {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <span className="text-sm text-white/60">
        Zinttech AI is installed on this device.
      </span>
    );
  }

  async function click() {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
    } else {
      setHelp(true);
    }
  }

  return (
    <>
      <button onClick={click} className={className}>
        {label}
      </button>

      {help && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-neutral-800 p-6 text-white">
            <h2 className="mb-1 text-lg font-semibold">Install Zinttech AI</h2>
            <p className="mb-4 text-sm text-white/60">
              Your browser did not offer the install window, so here is how to do
              it yourself:
            </p>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <strong className="text-white">Chrome or Edge:</strong> click the
                install icon at the right end of the address bar, or open the
                browser menu and choose Install Zinttech AI.
              </li>
              <li>
                <strong className="text-white">Safari on a Mac:</strong> choose
                File, then Add to Dock.
              </li>
              <li>
                <strong className="text-white">Safari on iPhone or iPad:</strong>{" "}
                tap Share, then Add to Home Screen.
              </li>
              <li>
                <strong className="text-white">Firefox on a computer:</strong> it
                cannot install web apps. Open this page in Chrome or Edge.
              </li>
            </ul>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setHelp(false)}
                className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
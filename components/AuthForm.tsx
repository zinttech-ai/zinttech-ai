"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";

export default function AuthForm() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setMessage("");
    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else if (mode === "signup" && !data.session)
      setMessage("Check your email to confirm your account, then sign in.");
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-900 p-4 text-white">
      <div className="w-full max-w-sm rounded-2xl bg-neutral-800 p-6">
        <h1 className="mb-1 text-2xl font-bold">Zinttech AI</h1>
        <p className="mb-5 text-sm text-white/60">
          {mode === "signin" ? "Sign in to continue" : "Create your account"}
        </p>
        <input
          className="mb-3 w-full rounded-lg bg-neutral-700 px-3 py-2 outline-none"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="mb-3 w-full rounded-lg bg-neutral-700 px-3 py-2 outline-none"
          type="password"
          placeholder="Password (at least 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button
          onClick={submit}
          disabled={busy}
          className="w-full rounded-lg bg-[#7a1212] py-2 font-semibold hover:bg-[#931818] disabled:opacity-50"
        >
          {busy ? "Please wait..." : mode === "signin" ? "Sign in" : "Sign up"}
        </button>
                {mode === "signup" && (
          <p className="mt-3 text-xs text-white/50">
            By signing up, you confirm you are 18 or older and agree to our{" "}
            <Link href="/terms" target="_blank" className="underline">
              Terms
            </Link>
            ,{" "}
            <Link href="/privacy" target="_blank" className="underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/guidelines" target="_blank" className="underline">
              Community Guidelines
            </Link>
            .
          </p>
        )}
        {message && <p className="mt-3 text-sm text-red-300">{message}</p>}
        <button
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMessage("");
          }}
          className="mt-4 text-sm text-white/60 underline"
        >
          {mode === "signin"
            ? "No account? Sign up"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
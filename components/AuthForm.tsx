"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import Logo from "./Logo";

type Props = { initialMode?: "signin" | "signup"; onBack?: () => void };

export default function AuthForm({ initialMode = "signin", onBack }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(true);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setMessage("");
    setIsError(true);
    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message);
    } else if (mode === "signup" && !data.session) {
      setIsError(false);
      setMessage("Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  const field =
    "mb-3 w-full rounded-lg bg-neutral-700 px-3 py-2.5 text-base outline-none placeholder:text-white/40";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-900 p-4 text-white">
      <div className="w-full max-w-sm">
        {onBack && (
          <button
            onClick={onBack}
            className="mb-6 text-sm text-white/60 hover:text-white"
          >
            Back
          </button>
        )}
        <div className="rounded-2xl bg-neutral-800 p-7">
          <Logo className="mb-5 h-9 w-auto" />
          <h1 className="text-2xl font-semibold">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mb-6 mt-1 text-sm text-white/60">
            {mode === "signin"
              ? "Sign in to continue to Zinttech AI."
              : "Free to start. No card needed."}
          </p>

          <input
            className={field}
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={field}
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder="Password (at least 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <button
            onClick={submit}
            disabled={busy}
            className="w-full rounded-lg bg-[#7a1212] py-2.5 font-semibold hover:bg-[#931818] disabled:opacity-50"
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

          {message && (
            <p
              className={`mt-3 text-sm ${
                isError ? "text-red-300" : "text-green-400"
              }`}
            >
              {message}
            </p>
          )}

          <button
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setMessage("");
            }}
            className="mt-5 text-sm text-white/60 underline"
          >
            {mode === "signin"
              ? "No account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
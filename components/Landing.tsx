"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import InstallButton from "./InstallButton";
import SiteFooter from "./SiteFooter";

type Props = { onSignIn: () => void; onSignUp: () => void };

const features = [
  {
    title: "Chat and voice notes",
    text: "Ask questions, write, plan and learn. Speak instead of typing when it is faster, and search or export any chat later.",
  },
  {
    title: "Projects",
    text: "Keep related chats together, with instructions and notes the AI uses every time you work inside that project.",
  },
  {
    title: "Your own AI agents",
    text: "Give an agent a name, instructions and the facts about your business, and it answers the way you would.",
  },
  {
    title: "Chat on your website",
    text: "Copy one line of code onto your site and visitors can talk to your agent. It can share your payment link when they are ready to buy.",
  },
  {
    title: "Marketplace",
    text: "Publish an agent for others to try, or discover agents built by other businesses and creators.",
  },
];

const steps = [
  {
    title: "Create your assistant",
    text: "Name it, tell it how to talk, and give it your prices, hours and answers to common questions.",
  },
  {
    title: "Get your key",
    text: "One click creates a private key that connects your assistant to your website.",
  },
  {
    title: "Paste one line",
    text: "Add the line of code to your website and the chat bubble appears.",
  },
];

const soon = [
  "Website scan: paste your link and the assistant learns your site",
  "Connected apps such as Google Drive, Notion and Slack",
  "A coding mode for developers",
  "Phone apps on the App Store and Google Play",
];

const faqs = [
  {
    q: "Is it free?",
    a: "Yes, there is a free plan to start. Paid plans with higher limits are coming.",
  },
  {
    q: "Do you take payments from my customers?",
    a: "No. Your assistant can share your own payment link, and the payment happens on your payment provider page.",
  },
  {
    q: "Can the AI make mistakes?",
    a: "Yes. AI can be wrong, so give your assistant clear information and check important answers. Every chat carries a reminder.",
  },
  {
    q: "Do I need a website?",
    a: "No. You can use Zinttech AI as a chat assistant on its own, or publish an agent in the Marketplace.",
  },
];

export default function Landing({ onSignIn, onSignUp }: Props) {
  const [origin, setOrigin] = useState("https://your-site");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <div className="min-h-dvh bg-neutral-900 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <Logo className="h-7 w-auto" />
          <span className="text-lg font-semibold tracking-tight">Zinttech AI</span>
        </div>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/marketplace"
            className="hidden rounded-lg px-3 py-2 text-white/70 hover:text-white sm:block"
          >
            Marketplace
          </Link>
          <Link
            href="/plans"
            className="hidden rounded-lg px-3 py-2 text-white/70 hover:text-white sm:block"
          >
            Plans
          </Link>
          <button
            onClick={onSignIn}
            className="rounded-lg px-3 py-2 text-white/80 hover:text-white"
          >
            Sign in
          </button>
          <button
            onClick={onSignUp}
            className="rounded-lg bg-[#7a1212] px-4 py-2 font-semibold hover:bg-[#931818]"
          >
            Get started
          </button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 md:grid-cols-[1.15fr_0.85fr] md:pt-20">
        <div>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] md:text-6xl">
            An AI assistant for your business, ready in minutes.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
            Chat with Zinttech AI, or build an assistant that knows your
            business and answers your customers on your website while you get on
            with your day.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              onClick={onSignUp}
              className="rounded-xl bg-[#7a1212] px-6 py-3 font-semibold hover:bg-[#931818]"
            >
              Start free
            </button>
            <InstallButton />
          </div>
          <p className="mt-4 text-sm text-white/50">
            Free to start. No card needed.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-sm md:max-w-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-0 rounded-full bg-[radial-gradient(closest-side,rgba(150,20,35,0.35),transparent)] blur-2xl"
          />
          <Logo className="relative mx-auto h-auto w-full max-w-md" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="max-w-2xl text-3xl font-semibold md:text-4xl">
          Everything you need to talk to your customers, in one place.
        </h2>
        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {features.map((f) => (
            <div
              key={f.title}
              className="grid gap-2 py-6 md:grid-cols-[18rem_1fr] md:gap-10"
            >
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="max-w-2xl leading-relaxed text-white/65">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-black/25">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">
              From sign-up to live on your website
            </h2>
            <ol className="mt-8 space-y-6">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-sm">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-semibold">{s.title}</div>
                    <p className="mt-1 text-white/65">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-center">
            <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5 text-sm leading-relaxed text-white/80">
              <code>{`<script src="${origin}/widget.js"\n  data-key="YOUR_KEY"\n  defer></script>`}</code>
            </pre>
            <p className="mt-3 text-sm text-white/50">
              That is the whole install. One line, just before the closing body
              tag of your website.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">
              Install it on your computer
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/65">
              Zinttech AI installs from your browser into its own window, with
              its own icon on your desktop or taskbar. It works in Chrome and
              Edge, and in Safari through Add to Dock. Phone apps for the App
              Store and Google Play are coming later.
            </p>
            <div className="mt-6">
              <InstallButton
                label="Install on desktop"
                className="rounded-xl bg-[#7a1212] px-6 py-3 font-semibold hover:bg-[#931818]"
              />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">Coming soon</h2>
            <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {soon.map((s) => (
                <li key={s} className="py-3 text-white/70">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16">
        <h2 className="text-3xl font-semibold md:text-4xl">Questions</h2>
        <div className="mt-8 border-t border-white/10">
          {faqs.map((f) => (
            <details key={f.q} className="border-b border-white/10 py-4">
              <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
              </summary>
              <p className="mt-2 leading-relaxed text-white/65">{f.a}</p>
            </details>
          ))}
          <details className="border-b border-white/10 py-4">
            <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
              Who can see my chats?
            </summary>
            <p className="mt-2 leading-relaxed text-white/65">
              Your chats are saved to your account. You can export them, or
              delete them and your account, in Settings. Read our{" "}
              <Link href="/privacy" className="text-white underline">
                Privacy Policy
              </Link>{" "}
              for the details.
            </p>
          </details>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-6">
        <div className="rounded-3xl border border-white/10 bg-black/25 px-6 py-12 text-center md:py-16">
          <h2 className="mx-auto max-w-xl text-3xl font-semibold md:text-4xl">
            Start free, and upgrade when your business grows.
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onSignUp}
              className="rounded-xl bg-[#7a1212] px-6 py-3 font-semibold hover:bg-[#931818]"
            >
              Create your free account
            </button>
            <Link
              href="/plans"
              className="rounded-xl border border-white/20 px-6 py-3 font-semibold hover:bg-white/10"
            >
              See plans
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-10">
        <SiteFooter />
      </div>
    </div>
  );
}
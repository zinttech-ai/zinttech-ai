"use client";
import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 120;

async function blobToWav(blob: Blob): Promise<Blob> {
  const arrayBuffer = await blob.arrayBuffer();
  const ctx = new AudioContext();
  const decoded = await ctx.decodeAudioData(arrayBuffer);
  await ctx.close();

  const rate = 16000;
  const length = Math.max(1, Math.ceil(decoded.duration * rate));
  const offline = new OfflineAudioContext(1, length, rate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  const samples = rendered.getChannelData(0);

  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++)
      view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

type Props = {
  token: string;
  disabled?: boolean;
  onText: (text: string) => void;
};

export default function VoiceButton({ token, disabled, onText }: Props) {
  const [state, setState] = useState<"idle" | "recording" | "working">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelledRef = useRef(false);

  function clearTimers() {
    if (tickRef.current) clearInterval(tickRef.current);
    if (maxRef.current) clearTimeout(maxRef.current);
    tickRef.current = null;
    maxRef.current = null;
  }

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearTimers();
      const r = recorderRef.current;
      if (r && r.state === "recording") r.stop();
    };
  }, []);

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      cancelledRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimers();
        if (cancelledRef.current) {
          setState("idle");
          return;
        }
        setState("working");
        try {
          const raw = new Blob(chunksRef.current, { type: recorder.mimeType });
          const wav = await blobToWav(raw);
          const form = new FormData();
          form.append("audio", wav, "voice.wav");
          const res = await fetch("/api/transcribe", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form,
          });
          const data = await res.json();
          if (data.text) onText(data.text);
          else setError(data.error || "Could not understand the audio.");
        } catch {
          setError("Could not process the recording. Please try again.");
        }
        setState("idle");
      };

      recorder.start();
      recorderRef.current = recorder;
      setSeconds(0);
      setState("recording");
      tickRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
      maxRef.current = setTimeout(stop, MAX_SECONDS * 1000);
    } catch {
      setError(
        "Microphone access was blocked. Allow the microphone in your browser and try again."
      );
    }
  }

  function stop() {
    const r = recorderRef.current;
    if (r && r.state === "recording") r.stop();
  }

  function cancel() {
    cancelledRef.current = true;
    stop();
  }

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="relative flex items-center gap-1">
      {error && (
        <div className="absolute bottom-full right-0 mb-2 w-64 rounded-lg bg-neutral-700 p-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {state === "idle" && (
        <button
          onClick={start}
          disabled={disabled}
          title="Record a voice note"
          className="rounded-xl p-2 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <path d="M12 19v3" />
          </svg>
        </button>
      )}

      {state === "recording" && (
        <>
          <button
            onClick={cancel}
            title="Cancel"
            className="rounded-xl px-2 py-2 text-sm text-white/60 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            onClick={stop}
            title="Stop and transcribe"
            className="flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold hover:bg-red-500"
          >
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-sm bg-white" />
            {time}
          </button>
        </>
      )}

      {state === "working" && (
        <span className="px-2 text-sm text-white/60">Transcribing...</span>
      )}
    </div>
  );
}
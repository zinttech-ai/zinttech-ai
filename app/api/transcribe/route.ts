import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: userData, error: authError } =
      await supabase.auth.getUser(token);
    if (authError || !userData.user) {
      return NextResponse.json(
        { error: "Your session expired. Please sign in again." },
        { status: 401 }
      );
    }

    const form = await req.formData();
    const file = form.get("audio");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No audio received." }, { status: 400 });
    }
    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: "That recording is too long. Please keep it under 2 minutes." },
        { status: 400 }
      );
    }

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY || "",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: "Transcribe this audio exactly as spoken, in the language spoken. Return only the transcript text with no extra commentary. If there is no speech, return nothing.",
                },
                { inlineData: { mimeType: "audio/wav", data: base64 } },
              ],
            },
          ],
        }),
      }
    );

    if (!res.ok) {
      console.error("TRANSCRIBE FAILED:", res.status, await res.text());
      return NextResponse.json(
        { error: "Transcription failed. Please try again in a moment." },
        { status: 502 }
      );
    }

    const data = await res.json();
    const parts: { text?: string }[] =
      data.candidates?.[0]?.content?.parts ?? [];
    const text = parts.map((p) => p.text ?? "").join("").trim();

    if (!text) {
      return NextResponse.json({
        error: "I couldn't hear anything. Please try again and speak a little closer.",
      });
    }
    return NextResponse.json({ text });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong with the recording." },
      { status: 500 }
    );
  }
}
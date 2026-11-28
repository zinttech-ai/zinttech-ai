import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    }

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) {
      return NextResponse.json(
        { error: "Your session expired. Please sign in again." },
        { status: 401 }
      );
    }
    const uid = data.user.id;

    const body = await req.json().catch(() => ({}));
    if (body.confirm !== "DELETE") {
      return NextResponse.json(
        { error: "Please type DELETE to confirm." },
        { status: 400 }
      );
    }

    await admin.storage.from("avatars").remove([`${uid}/avatar`]);

    const { error: delError } = await admin.auth.admin.deleteUser(uid);
    if (delError) {
      console.error("ACCOUNT DELETE FAILED:", delError);
      return NextResponse.json(
        { error: "Could not delete the account. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
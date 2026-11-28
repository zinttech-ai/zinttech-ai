"use client";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import type { Profile } from "../lib/types";
import Avatar from "./Avatar";

type Props = {
  userId: string;
  email: string;
  profile: Profile;
  onClose: () => void;
  onSaved: (p: Partial<Profile>) => void;
};

export default function ProfileModal({
  userId,
  email,
  profile,
  onClose,
  onSaved,
}: Props) {
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [orgName, setOrgName] = useState(profile.organization_name);
  const [orgWebsite, setOrgWebsite] = useState(profile.organization_website);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function uploadAvatar(file: File) {
    setMessage("");
    if (file.size > 2 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 2 MB.");
      return;
    }
    const path = `${userId}/avatar`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (error) {
      setMessage(error.message);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    setAvatarUrl(`${data.publicUrl}?v=${Date.now()}`);
  }

  async function save() {
    setMessage("");
    let website = orgWebsite.trim();
    if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
    if (website) {
      try {
        new URL(website);
      } catch {
        setMessage("That website address doesn't look right.");
        return;
      }
    }

    setBusy(true);
    const changes = {
      display_name: displayName.trim(),
      avatar_url: avatarUrl,
      organization_name: orgName.trim(),
      organization_website: website,
    };
    const { error } = await supabase.from("profiles").upsert({
      user_id: userId,
      ...changes,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      setMessage(error.message);
    } else {
      onSaved(changes);
      onClose();
    }
    setBusy(false);
  }

  const input =
    "w-full rounded-lg bg-neutral-700 px-3 py-2 text-base outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-neutral-800 p-6 text-white">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Profile</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            Close
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar url={avatarUrl} name={displayName || email} size={72} />
            <label className="cursor-pointer rounded-lg bg-neutral-700 px-3 py-2 text-sm hover:bg-neutral-600">
              Change photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadAvatar(f);
                }}
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-sm text-white/70">Name</label>
            <input
              className={input}
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="What should we call you?"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-white/70">Email</label>
            <div className="truncate rounded-lg bg-neutral-900 px-3 py-2 text-white/60">
              {email}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="mb-1 text-sm font-semibold">Organization</h3>
            <p className="mb-3 text-xs text-white/50">
              Needed to publish public agents. Your name and organization are
              shown next to them in the Marketplace.
            </p>
            <div className="space-y-3">
              <input
                className={input}
                maxLength={80}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Organization or business name"
              />
              <input
                className={input}
                maxLength={200}
                value={orgWebsite}
                onChange={(e) => setOrgWebsite(e.target.value)}
                placeholder="Website, for example mybakery.com"
              />
            </div>
          </div>
        </div>

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={busy}
            className="rounded-lg bg-[#7a1212] px-4 py-2 text-sm font-semibold hover:bg-[#931818] disabled:opacity-50"
          >
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useState, type FormEvent } from "react";

const MAX_LENGTH = 150;

/** Kept in this browser only, because Hevy doesn't share bios with apps. */
export function ProfileBio({ username }: { username: string }) {
  const storageKey = `bio:${username}`;
  const [bio, setBio] = useState(() => localStorage.getItem(storageKey) ?? "");
  const [isEditing, setIsEditing] = useState(false);

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get("bio")).trim();
    localStorage.setItem(storageKey, typed);
    setBio(typed);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <button type="button" onClick={() => setIsEditing(true)} className="mt-3 block text-left break-words">
        {bio || <span className="text-accent">Add a bio</span>}
        {bio && <span className="ml-2 text-sm text-accent">Edit</span>}
      </button>
    );
  }
  return (
    <form onSubmit={save} className="mt-3 flex gap-2">
      <input
        name="bio"
        aria-label="Bio"
        defaultValue={bio}
        maxLength={MAX_LENGTH}
        autoFocus
        className="min-w-0 flex-1 rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
      />
      <button type="submit" className="rounded-lg bg-accent px-4 font-medium">Save</button>
    </form>
  );
}

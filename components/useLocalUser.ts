"use client";

import { useEffect, useMemo, useState } from "react";

export type LocalUser = { userId: string; name: string };

export function useLocalUser() {
  const [userId, setUserId] = useState<string>("");
  const [name, setName] = useState<string>("");

  useEffect(() => {
    const key = "tripapp_guest_v1";
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as LocalUser;
        setUserId(parsed.userId);
        setName(parsed.name);
        return;
      } catch {}
    }

    const newUser: LocalUser = {
      userId: crypto.randomUUID(),
      name: "Alice",
    };
    localStorage.setItem(key, JSON.stringify(newUser));
    setUserId(newUser.userId);
    setName(newUser.name);
  }, []);

  function updateName(next: string) {
    setName(next);
    if (userId) {
      localStorage.setItem("tripapp_guest_v1", JSON.stringify({ userId, name: next }));
    }
  }

  return useMemo(() => ({ userId, name, updateName }), [userId, name]);
}

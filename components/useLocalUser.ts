"use client";

import { useEffect, useMemo, useState } from "react";

export type LocalUser = { userId: string; name: string };

function randomName() {
  // include mock names from the screenshot
  const pool = ["Alice", "Tom", "Emma", "Jordan", "Sam", "Chris", "Taylor", "Riley"];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function useLocalUser(): LocalUser {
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
      name: "Alice", // default for main demo, incognito will be different storage
    };
    localStorage.setItem(key, JSON.stringify(newUser));
    setUserId(newUser.userId);
    setName(newUser.name);
  }, []);

  return useMemo(() => ({ userId, name }), [userId, name]);
}

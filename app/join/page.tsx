"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton } from "@/components/ui";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLocalUser } from "@/components/useLocalUser";
import { useRouter } from "next/navigation";
import { useState } from "react";

function formatDateRange(start?: string, end?: string) {
  if (!start || !end) return "";
  const s = new Date(start).toLocaleDateString([], { month: "short", day: "numeric" });
  const e = new Date(end).toLocaleDateString([], { month: "short", day: "numeric" });
  return `${s} – ${e}`;
}

export default function Join() {
  const router = useRouter();
  const { userId, name, updateName } = useLocalUser();
  const joinByCode = useMutation(api.trips.joinByCode);

  const [code, setCode] = useState("");
  const [myName, setMyName] = useState(name);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Keep local input in sync when the stored name loads
  if (!myName && name) setMyName(name);

  const normalizedCode = code.trim().toUpperCase();
  const preview = useQuery(
    api.trips.previewByCode,
    normalizedCode.length >= 4 ? { code: normalizedCode } : "skip"
  );

  async function onJoin() {
    if (!myName.trim()) return;
    setErr(null);
    setBusy(true);
    try {
      updateName(myName.trim());
      const res = await joinByCode({ userId, userName: myName.trim(), code: normalizedCode });
      router.push(`/trip/${res.tripId}`);
    } catch (e: any) {
      setErr(e?.message ?? "Join failed");
    } finally {
      setBusy(false);
    }
  }

  const canJoin = !!preview && !!myName.trim() && !busy;

  return (
    <IPhoneShell title="Join Trip" backHref="/">
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow label="Your Name" value={myName} onChange={setMyName} placeholder="Enter your name" />
          <InputRow
            label="Invite Code"
            value={code}
            onChange={(v) => setCode(v.toUpperCase())}
            placeholder="ABC123"
          />
        </Card>

        {/* Preview */}
        {normalizedCode.length >= 4 && (
          <div>
            {preview === undefined ? (
              <div className="text-center text-[12px] text-black/40 py-2">Looking up code…</div>
            ) : preview === null ? (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-[13px] text-red-600">
                Invalid or expired invite code
              </div>
            ) : (
              <div className="rounded-xl bg-green-50 border border-green-100 px-4 py-3">
                <div className="text-[11px] font-bold tracking-widest uppercase text-green-700 mb-1">
                  You'll join
                </div>
                <div className="text-[15px] font-bold text-black">{preview.name}</div>
                <div className="text-[12px] text-black/50 mt-0.5">
                  {preview.destination} · {formatDateRange(preview.startDate, preview.endDate)}
                </div>
                <div className="text-[12px] text-black/50">{preview.memberCount} members</div>
              </div>
            )}
          </div>
        )}

        <PrimaryButton onClick={onJoin} disabled={!canJoin}>
          {busy ? "Joining…" : "Join Trip"}
        </PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

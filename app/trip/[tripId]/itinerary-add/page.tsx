"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, CalendarIcon } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

function defaultTimeISO() {
  const d = new Date();
  d.setHours(14, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AddActivityPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const router = useRouter();
  const { userId } = useLocalUser();
  const add = useMutation(api.activities.add);

  const [title, setTitle] = useState("");
  const [time, setTime] = useState(defaultTimeISO);
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const valid = title.trim().length > 0 && !!time;

  async function save() {
    if (!valid) return;
    setBusy(true);
    setErr(null);
    try {
      const ts = new Date(time).getTime();
      if (isNaN(ts)) throw new Error("Invalid time");
      await add({
        tripId,
        userId,
        title: title.trim(),
        startsAt: ts,
        location: location.trim() || undefined,
      });
      router.push(`/trip/${tripId}/itinerary`);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to add activity");
    } finally {
      setBusy(false);
    }
  }

  return (
    <IPhoneShell title="Add Activity" backHref={`/trip/${tripId}/itinerary`}>
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow label="Title" value={title} onChange={setTitle} placeholder="e.g. Eiffel Tower visit" />
          <InputRow label="Time" value={time} onChange={setTime} type="datetime-local" right={<CalendarIcon />} />
          <InputRow label="Location" value={location} onChange={setLocation} placeholder="Optional" />
        </Card>

        <div className="text-[12px] text-black/50 px-1">
          New activities start as <span className="font-semibold text-amber-700">Pending</span>. They become Confirmed after group input.
        </div>

        <PrimaryButton onClick={save} disabled={!valid || busy}>
          {busy ? "Saving…" : "Save Activity"}
        </PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

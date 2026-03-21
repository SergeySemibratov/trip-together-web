"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, CalendarIcon } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function AddActivityPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const router = useRouter();
  const { userId } = useLocalUser();
  const add = useMutation(api.activities.add);

  const [title, setTitle] = useState("New Activity");
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(14, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [location, setLocation] = useState("");

  async function save() {
    const ts = new Date(time).getTime();
    await add({ tripId, userId, title: title.trim(), startsAt: ts, location: location.trim() || undefined });
    router.push(`/trip/${params.tripId}/itinerary`);
  }

  return (
    <IPhoneShell title="Add Activity" backHref={`/trip/${params.tripId}/itinerary`}>
      <div className="p-4 space-y-4">
        <Card>
          <InputRow label="Title" value={title} onChange={setTitle} />
          <InputRow label="Time" value={time} onChange={setTime} type="datetime-local" right={<CalendarIcon />} />
          <InputRow label="Location" value={location} onChange={setLocation} placeholder="Optional" />
        </Card>
        <PrimaryButton onClick={save}>Save</PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

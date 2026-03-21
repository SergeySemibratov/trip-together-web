"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, ChevronRight, CalendarIcon } from "@/components/ui";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLocalUser } from "@/components/useLocalUser";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateTrip() {
  const router = useRouter();
  const { userId, name } = useLocalUser();
  const create = useMutation(api.trips.create);

  const [tripName, setTripName] = useState("Paris Adventure");
  const [destination, setDestination] = useState("Paris, France");
  const [dates, setDates] = useState("July 15 - July 20, 2024");
  const [currency, setCurrency] = useState("€  EUR  Euro");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function next() {
    setErr(null);
    setBusy(true);
    try {
      const res = await create({
        userId,
        userName: name,
        name: tripName.trim(),
        destination: destination.trim(),
        // store raw strings (demo). You can replace with real date handling later.
        startDate: "2024-07-15",
        endDate: "2024-07-20",
        currency: "EUR",
      });
      router.push(`/trip/${res.tripId}/invite`);
    } catch (e: any) {
      setErr(e?.message ?? "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <IPhoneShell title="Create Trip" backHref="/">
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow label="Trip Name" value={tripName} onChange={setTripName} />
          <InputRow label="Destination" value={destination} onChange={setDestination} right={<ChevronRight />} />
          <InputRow label="Dates" value={dates} onChange={setDates} right={<CalendarIcon />} />
          <InputRow label="Currency" value={currency} onChange={setCurrency} right={<ChevronRight />} />
        </Card>

        <div className="pt-2">
          <PrimaryButton onClick={next} disabled={busy}>
            Next
          </PrimaryButton>
        </div>
      </div>
    </IPhoneShell>
  );
}

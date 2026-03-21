"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, ChevronRight } from "@/components/ui";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLocalUser } from "@/components/useLocalUser";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Join() {
  const router = useRouter();
  const { userId, name } = useLocalUser();
  const joinByCode = useMutation(api.trips.joinByCode);

  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onJoin() {
    setErr(null);
    setBusy(true);
    try {
      const res = await joinByCode({ userId, userName: name, code: code.trim().toUpperCase() });
      router.push(`/trip/${res.tripId}`);
    } catch (e: any) {
      setErr(e?.message ?? "Join failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <IPhoneShell title="Join Trip" backHref="/">
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow
            label="Invite Code"
            value={code}
            onChange={setCode}
            placeholder="ABC123"
            right={<ChevronRight />}
          />
        </Card>

        <PrimaryButton onClick={onJoin} disabled={busy || !code.trim()}>
          Join
        </PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, PrimaryButton } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

function mmss(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function QuickPollPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const ensure = useMutation(api.polls.ensureQuick);
  const latest = useQuery(api.polls.getLatestQuick, { tripId });
  const vote = useMutation(api.polls.vote);

  const [choice, setChoice] = useState<"yes" | "no" | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    void ensure({ tripId, userId });
  }, [ensure, tripId, userId]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const endsAt = latest?.poll?.endsAt ?? null;
  const remaining = useMemo(() => (endsAt ? Math.max(0, endsAt - now) : 25_000), [endsAt, now]);

  const yesOpt = latest?.options?.find((o) => o.label === "Yes");
  const noOpt = latest?.options?.find((o) => o.label === "No");

  async function submit() {
    if (!latest || !choice) return;
    const opt = choice === "yes" ? yesOpt : noOpt;
    if (!opt) return;
    await vote({ pollId: latest.poll._id, userId, optionId: opt._id });
    setChoice(null);
  }

  return (
    <IPhoneShell title="Quick Poll" backHref={`/trip/${params.tripId}`}>
      <div className="p-4 space-y-4">
        <Card>
          <div className="px-4 pt-4 pb-3 text-center">
            <div className="text-[15px] font-semibold">{latest?.poll?.question ?? "Leave now for the station?"}</div>
          </div>

          <div className="px-4 pb-4 space-y-3">
            <div className="flex gap-3">
              <button
                className={`flex-1 rounded-xl py-3 font-semibold text-[15px] ${
                  choice === "yes" ? "bg-[#1E66FF] text-white" : "bg-[#1E66FF]/10 text-[#1E66FF]"
                }`}
                onClick={() => setChoice("yes")}
              >
                Yes
              </button>
              <button
                className={`flex-1 rounded-xl py-3 font-semibold text-[15px] ${
                  choice === "no" ? "bg-[#EF4444] text-white" : "bg-[#EF4444]/10 text-[#EF4444]"
                }`}
                onClick={() => setChoice("no")}
              >
                No
              </button>
            </div>

            <div className="rounded-xl bg-[#F2F2F7] py-2 text-center text-[18px] font-extrabold text-[#1E66FF]">
              {mmss(remaining)}
            </div>

            <PrimaryButton onClick={submit} disabled={!choice || !latest}>
              Submit
            </PrimaryButton>
          </div>
        </Card>
      </div>
    </IPhoneShell>
  );
}

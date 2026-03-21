"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, PrimaryButton } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";

function Progress({ pct }: { pct: number }) {
  return (
    <div className="h-2 rounded-full bg-black/10 overflow-hidden">
      <div className="h-full bg-[#1E66FF]" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export default function ActivityPollPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const poll = useQuery(api.activityPoll.get, { tripId });
  const vote = useMutation(api.activityPoll.vote);

  const total = (poll?.options ?? []).reduce((s, o) => s + o.count, 0);

  return (
    <IPhoneShell title="Activity Poll" backHref={`/trip/${params.tripId}`}>
      <div className="p-4 space-y-4">
        <Card>
          <div className="px-4 pt-4 pb-3">
            <div className="text-[16px] font-semibold">What should we do tomorrow?</div>
          </div>
          <div className="px-4 pb-4 space-y-4">
            {(poll?.options ?? []).map((o) => {
              const pct = total ? (o.count / total) * 100 : 0;
              return (
                <button
                  key={o.optionId}
                  className="w-full text-left"
                  onClick={() => void vote({ tripId, userId, optionId: o.optionId as any })}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[14px] font-semibold">{o.label}</div>
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-black/60">
                      <span className="h-5 w-5 rounded-full border border-black/15 flex items-center justify-center text-[12px]">✓</span>
                      {o.count}
                    </div>
                  </div>
                  <div className="mt-2">
                    <Progress pct={pct} />
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <PrimaryButton onClick={() => {}}>Vote Now</PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

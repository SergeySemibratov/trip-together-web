"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function ActivityPollPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const poll = useQuery(api.activityPoll.get, { tripId });
  const vote = useMutation(api.activityPoll.vote);

  const [selected, setSelected] = useState<string | null>(null);

  const total = (poll?.options ?? []).reduce((s, o) => s + o.count, 0);

  async function handleVote() {
    if (!selected) return;
    await vote({ tripId, userId, optionId: selected as any });
  }

  return (
    <IPhoneShell
      title="Activity Poll"
      backHref={`/trip/${tripId}`}
      right={<span className="text-blue-600 font-semibold text-[13px]">Share</span>}
      bottomNav={<BottomNav tripId={tripId} active="poll" />}
    >
      <div className="p-4 space-y-4">
        <div>
          <div className="text-[17px] font-bold text-black leading-snug">
            {poll?.question ?? "What should we do tomorrow?"}
          </div>
          <div className="text-[12px] text-black/40 mt-1">
            {total} votes · Closes in 3h
          </div>
        </div>

        <div className="space-y-3">
          {(poll?.options ?? []).map((o) => {
            const pct = total ? (o.count / total) * 100 : 0;
            const isSelected = selected === o.optionId;
            return (
              <button
                key={o.optionId}
                className={`w-full text-left rounded-xl border-2 px-4 py-3 transition-all ${
                  isSelected ? "border-blue-500 bg-blue-50" : "border-black/10 bg-white"
                }`}
                onClick={() => setSelected(o.optionId)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-blue-500 border-blue-500" : "border-black/20"
                      }`}
                    >
                      {isSelected && (
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                          <path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span className="text-[14px] font-semibold text-black">{o.label}</span>
                  </div>
                  <span className="text-[12px] font-semibold text-black/50">{o.count} votes</span>
                </div>
                <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isSelected ? "bg-blue-500" : "bg-blue-300"}`}
                    style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleVote}
          disabled={!selected}
          className={`w-full rounded-xl py-3 font-semibold text-[15px] text-white transition-opacity ${
            selected ? "bg-[#1E66FF]" : "bg-[#1E66FF] opacity-40"
          }`}
        >
          Vote Now
        </button>
      </div>
    </IPhoneShell>
  );
}

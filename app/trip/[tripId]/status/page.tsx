"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import { useState } from "react";

type StatusKey = "ready" | "wait" | "break";

const STATUS_OPTIONS: { key: StatusKey; label: string; desc: string; icon: string; iconBg: string }[] = [
  { key: "ready", label: "Ready to Move", desc: "I'm good to go whenever", icon: "✓", iconBg: "bg-green-100" },
  { key: "wait", label: "Okay to Wait", desc: "Take your time, I'm settled", icon: "⏳", iconBg: "bg-blue-100" },
  { key: "break", label: "Need a Break", desc: "Let's pause for a bit", icon: "⚠", iconBg: "bg-amber-100" },
];

const BADGE: Record<StatusKey, { label: string; cls: string }> = {
  ready: { label: "Ready ✓", cls: "bg-green-100 text-green-700" },
  wait: { label: "Waiting", cls: "bg-blue-100 text-blue-700" },
  break: { label: "Need Break", cls: "bg-amber-100 text-amber-700" },
};

export default function StatusPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const setStatus = useMutation(api.status.set);
  const memberStatuses = useQuery(api.status.listForTrip, { tripId });

  const [selected, setSelected] = useState<StatusKey | null>(null);

  async function handleSelect(key: StatusKey) {
    setSelected(key);
    await setStatus({ tripId, userId, status: key });
  }

  return (
    <IPhoneShell
      title="Live Status"
      backHref={`/trip/${tripId}`}
      bottomNav={<BottomNav tripId={tripId} active="home" />}
    >
      <div className="p-4 space-y-3">
        <div className="text-[13px] text-black/50 leading-relaxed">
          Let your group know how you're doing right now — no messages needed.
        </div>

        {/* Status options */}
        {STATUS_OPTIONS.map((opt) => {
          const isActive = selected === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => handleSelect(opt.key)}
              className={`w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all ${
                isActive ? "border-blue-500 bg-blue-50" : "border-black/10 bg-white"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${opt.iconBg}`}>
                {opt.icon}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-[14px] text-black">{opt.label}</div>
                <div className="text-[12px] text-black/50 mt-0.5">{opt.desc}</div>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  isActive ? "bg-blue-500 border-blue-500 text-white" : "border-black/20"
                }`}
              >
                {isActive && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}

        {/* Group status panel */}
        {memberStatuses && memberStatuses.length > 0 && (
          <div className="rounded-xl bg-gray-50 border border-black/5 p-4 mt-2">
            <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">
              Group · {memberStatuses.length} Members
            </div>
            <div className="space-y-2">
              {memberStatuses.map((m) => {
                const badge = m.status ? BADGE[m.status as StatusKey] : null;
                return (
                  <div key={m.userId} className="flex items-center justify-between border-b border-black/5 pb-2 last:border-b-0 last:pb-0">
                    <div className="text-[13px] font-semibold text-black/70">{m.name}</div>
                    {badge ? (
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                    ) : (
                      <span className="text-[11px] text-black/30">No status</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </IPhoneShell>
  );
}

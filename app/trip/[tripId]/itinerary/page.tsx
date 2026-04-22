"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { useParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useLocalUser } from "@/components/useLocalUser";
import Link from "next/link";

function timeOnly(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function dayLabel(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}

export default function ItineraryPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const activities = useQuery(api.activities.list, { tripId, userId });
  const toggleConfirm = useMutation(api.activities.toggleConfirm);

  const items = activities ?? [];

  return (
    <IPhoneShell
      title="Today's Itinerary"
      backHref={`/trip/${tripId}`}
      right={
        <Link href={`/trip/${tripId}/itinerary-add`} className="text-blue-600 font-semibold text-[13px]">
          + Add
        </Link>
      }
      bottomNav={<BottomNav tripId={tripId} active="itinerary" />}
    >
      <div className="p-4">
        {items.length > 0 && (
          <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-4">
            {dayLabel(items[0]?.startsAt)}
          </div>
        )}

        <div>
          {items.map((a, i) => {
            const isConfirmed = a.status === "confirmed";
            const isLast = i === items.length - 1;
            const pct = a.memberCount > 0 ? Math.round((a.confirmedCount / a.memberCount) * 100) : 0;

            return (
              <div key={a._id} className="flex gap-3" style={{ minHeight: isLast ? undefined : 88 }}>
                <div className="w-12 flex-shrink-0 text-right pt-0.5">
                  <div className="text-[10px] font-bold text-black/40 leading-tight">
                    {timeOnly(a.startsAt).replace(" ", "\n")}
                  </div>
                </div>

                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                      isConfirmed ? "bg-[#1E66FF] border-[#1E66FF]" : "bg-white border-[#1E66FF]"
                    }`}
                  />
                  {!isLast && <div className="flex-1 w-px bg-black/10 mt-1" />}
                </div>

                <div className="flex-1 pb-6">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-bold text-black">{a.title}</span>
                    {isConfirmed ? (
                      <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-md tracking-wide">
                        CONFIRMED
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-md tracking-wide">
                        PENDING
                      </span>
                    )}
                  </div>
                  {a.location && (
                    <div className="text-[11px] text-black/40 mt-0.5">{a.location}</div>
                  )}

                  {/* Confirmation count + toggle */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-black/50 mb-1">
                        <span>{a.confirmedCount} of {a.memberCount} confirmed</span>
                        <span className="text-black/30">· {pct}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-black/10 overflow-hidden">
                        <div
                          className={`h-full ${isConfirmed ? "bg-green-500" : "bg-amber-400"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => void toggleConfirm({ activityId: a._id, userId })}
                      className={`flex-shrink-0 text-[11px] font-bold rounded-lg px-2.5 py-1.5 transition ${
                        a.userConfirmed
                          ? "bg-[#1E66FF] text-white"
                          : "bg-white border border-[#1E66FF] text-[#1E66FF]"
                      }`}
                    >
                      {a.userConfirmed ? "✓ I'm in" : "I'm in"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {items.length === 0 && (
          <div className="text-center py-10 text-black/40 text-[13px]">No activities yet</div>
        )}

        <Link
          href={`/trip/${tripId}/itinerary-add`}
          className="w-full mt-2 flex items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 py-3 text-[13px] font-bold text-blue-500"
        >
          ＋ Add Activity
        </Link>
      </div>
    </IPhoneShell>
  );
}

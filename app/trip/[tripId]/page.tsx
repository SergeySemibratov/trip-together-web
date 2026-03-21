"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, SmallButton, SmallButtonOutline, ChevronRight, CheckCircle, XCircle } from "@/components/ui";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

function timeOnly(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function TripDashboard() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;

  const dash = useQuery(api.dashboard.get, { tripId });

  const ready = dash?.counts.ready ?? 0;
  const brk = dash?.counts.break ?? 0;
  const pill =
    ready > 0 && brk > 0 ? `Mixed - ${ready} Ready / ${brk} Break` : ready > 0 ? `${ready} Ready` : brk > 0 ? `${brk} Break` : "—";

  return (
    <IPhoneShell title="Trip Dashboard" backHref="/" right={<div className="text-blue-600 font-semibold text-lg">+</div>}>
      <div className="p-4">
        <Card>
          <div className="px-4 pt-4 pb-3 border-b border-black/5">
            <div className="text-[13px] font-semibold text-black/60">Next Up:</div>
            <div className="mt-1 text-[18px] font-extrabold">{dash?.nextUp?.title ?? "—"}</div>
            <div className="text-[14px] font-semibold text-black/70">{timeOnly(dash?.nextUp?.startsAt) || ""}</div>

            <div className="mt-3 flex items-center gap-2">
              <div className="text-[13px] font-semibold text-black/60">Group Status:</div>
              <div className="text-[12px] font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700">{pill}</div>
              <a href={`/trip/${params.tripId}/status`} className="ml-auto text-blue-600 text-[12px] font-semibold">
                See
              </a>
            </div>
          </div>

          <div className="px-4 py-3 space-y-2">
            <div className="flex gap-2">
              <SmallButton href={`/trip/${params.tripId}/poll`}>Quick Poll</SmallButton>
              <SmallButtonOutline href={`/trip/${params.tripId}/itinerary`}>Add Activity</SmallButtonOutline>
            </div>
            <button
              className="w-full rounded-lg bg-[#1E66FF] text-white font-semibold py-2 text-[13px] flex items-center justify-between px-3"
              onClick={() => (window.location.href = `/trip/${params.tripId}/expenses`)}
            >
              <span>Split Expense</span>
              <span className="text-white/80">
                <ChevronRight />
              </span>
            </button>
          </div>

          <div className="px-4 pb-4">
            <div className="text-[13px] font-semibold text-black/60 mb-2">Today’s Schedule</div>
            <div className="rounded-2xl bg-white border border-black/5 overflow-hidden">
              {(dash?.activities ?? []).slice(0, 4).map((a) => (
                <div key={a._id} className="px-4 py-3 flex items-center justify-between border-t first:border-t-0 border-black/5">
                  <div className="flex items-center gap-3">
                    <div className="text-[13px] text-black/60 w-[64px]">{timeOnly(a.startsAt)}</div>
                    <div className="text-[14px] font-semibold">{a.title}</div>
                  </div>
                  <div>{a.status === "confirmed" ? <CheckCircle /> : a.status === "pending" ? <XCircle /> : null}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="mt-4">
          <a href={`/trip/${params.tripId}/activity-poll`} className="text-blue-600 font-semibold text-[14px]">
            Open Activity Poll
          </a>
        </div>
      </div>
    </IPhoneShell>
  );
}

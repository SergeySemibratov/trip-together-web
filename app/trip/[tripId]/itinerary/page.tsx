"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, PrimaryButton, ChevronRight } from "@/components/ui";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

function timeOnly(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function Chip({ label, tone }: { label: string; tone: "green" | "amber" }) {
  const cls =
    tone === "green"
      ? "bg-green-100 text-green-700"
      : "bg-amber-100 text-amber-700";
  return <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${cls}`}>{label}</span>;
}

export default function ItineraryPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;

  const trip = useQuery(api.trips.getTrip, { tripId });
  const activities = useQuery(api.activities.list, { tripId });

  const items = (activities ?? []).slice(0, 4);

  return (
    <IPhoneShell title="Today's Itinerary" backHref={`/trip/${params.tripId}`}>
      <div className="p-4 space-y-4">
        <Card>
          <div className="px-4 py-3 border-b border-black/5">
            <div className="text-[13px] font-semibold text-black/60">{trip?.name ?? "—"}</div>
          </div>

          <div className="px-4 py-2">
            {items.map((a) => (
              <div key={a._id} className="py-3 border-t first:border-t-0 border-black/5 flex items-center justify-between">
                <div>
                  <div className="text-[13px] text-black/60">{timeOnly(a.startsAt)}</div>
                  <div className="text-[14px] font-semibold">{a.title}</div>
                  {a.location ? <div className="text-[12px] text-black/50">📍 {a.location}</div> : null}
                </div>
                {a.status === "confirmed" ? <Chip label="Confirmed" tone="green" /> : <Chip label="Pending" tone="amber" />}
              </div>
            ))}
          </div>

          <div className="px-4 pb-4">
            <PrimaryButton href={`/trip/${params.tripId}/itinerary-add`}>Add Activity</PrimaryButton>
          </div>
        </Card>

        <button className="w-full text-blue-600 font-semibold text-[14px] flex items-center justify-center gap-1">
          See details <ChevronRight />
        </button>
      </div>
    </IPhoneShell>
  );
}

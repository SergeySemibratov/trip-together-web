"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { Card, SmallButton, SmallButtonOutline, CheckCircle, XCircle } from "@/components/ui";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

function timeOnly(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDateRange(start?: string, end?: string) {
  if (!start || !end) return "";
  const s = new Date(start).toLocaleDateString([], { month: "short", day: "numeric" });
  const e = new Date(end).toLocaleDateString([], { month: "short", day: "numeric" });
  return `${s} – ${e}`;
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "just now";
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function feedIcon(type: string) {
  if (type === "activity") return "📅";
  if (type === "expense") return "💶";
  if (type === "member") return "👋";
  if (type === "status") return "📡";
  if (type === "quickVote" || type === "activityVote") return "🗳️";
  return "•";
}

const AVATAR_COLORS = ["#1E66FF", "#16A34A", "#9333ea", "#ea580c", "#0891b2"];

export default function TripDashboard() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;

  const dash = useQuery(api.dashboard.get, { tripId });
  const trip = useQuery(api.trips.getTrip, { tripId });
  const members = useQuery(api.members.list, { tripId });
  const feed = useQuery(api.feed.list, { tripId, limit: 6 });

  const ready = dash?.counts.ready ?? 0;
  const brk = dash?.counts.break ?? 0;
  const pill =
    ready > 0 && brk > 0
      ? `Mixed · ${ready} Ready / ${brk} Break`
      : ready > 0
      ? `${ready} Ready`
      : brk > 0
      ? `${brk} Break`
      : "—";

  return (
    <IPhoneShell
      title={trip?.name ?? "Trip"}
      right={
        <a href={`/trip/${tripId}/invite`} className="text-blue-600 font-semibold text-[13px]">
          Invite
        </a>
      }
      bottomNav={<BottomNav tripId={tripId} active="home" />}
    >
      <div className="p-4 space-y-3">
        {/* Trip header card */}
        <Card>
          <div className="px-4 pt-4 pb-3">
            <div className="text-[13px] font-semibold text-black/50 mb-1">
              {trip?.destination ?? ""} · {formatDateRange(trip?.startDate, trip?.endDate)}
            </div>

            {/* Member avatars */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {(members ?? []).slice(0, 5).map((m, i) => (
                  <div
                    key={m.userId}
                    className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white"
                    style={{
                      backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
                      marginLeft: i === 0 ? 0 : -8,
                      zIndex: 10 - i,
                      position: "relative",
                    }}
                  >
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {(members?.length ?? 0) > 5 && (
                  <div
                    className="w-7 h-7 rounded-full border-2 border-white bg-gray-300 flex items-center justify-center text-[10px] font-bold text-gray-600"
                    style={{ marginLeft: -8, position: "relative", zIndex: 4 }}
                  >
                    +{(members?.length ?? 0) - 5}
                  </div>
                )}
              </div>
              <span className="text-[12px] text-black/50">{members?.length ?? 0} members</span>
            </div>
          </div>

          {/* Group status */}
          <div className="px-4 py-3 border-t border-black/5 flex items-center justify-between">
            <div className="text-[13px] font-semibold text-black/60">Group Status</div>
            <div className="flex items-center gap-2">
              <div className="text-[12px] font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700">{pill}</div>
              <a href={`/trip/${tripId}/status`} className="text-blue-600 text-[12px] font-semibold">
                Update →
              </a>
            </div>
          </div>

          {/* Next up */}
          {dash?.nextUp && (
            <div className="px-4 py-3 border-t border-black/5">
              <div className="text-[11px] font-semibold text-black/40 uppercase tracking-wide mb-1">Next Up</div>
              <div className="text-[15px] font-bold">{dash.nextUp.title}</div>
              <div className="text-[13px] text-black/50">{timeOnly(dash.nextUp.startsAt)}</div>
            </div>
          )}
        </Card>

        {/* Quick actions */}
        <div className="flex gap-2">
          <SmallButton href={`/trip/${tripId}/poll`}>Quick Poll</SmallButton>
          <SmallButtonOutline href={`/trip/${tripId}/itinerary-add`}>+ Activity</SmallButtonOutline>
        </div>

        {/* Today's schedule */}
        <Card>
          <div className="px-4 pt-3 pb-1 text-[13px] font-semibold text-black/60">Today's Schedule</div>
          <div className="px-4 pb-3">
            {(dash?.activities ?? []).slice(0, 4).map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between border-t first:border-t-0 border-black/5">
                <div className="flex items-center gap-3">
                  <div className="text-[12px] text-black/50 w-[60px]">{timeOnly(a.startsAt)}</div>
                  <div className="text-[14px] font-semibold">{a.title}</div>
                </div>
                <div>{a.status === "confirmed" ? <CheckCircle /> : <XCircle />}</div>
              </div>
            ))}
            {(dash?.activities ?? []).length === 0 && (
              <div className="py-4 text-center text-[13px] text-black/40">No activities yet</div>
            )}
          </div>
        </Card>

        {/* Activity Feed */}
        <Card>
          <div className="px-4 pt-3 pb-2 text-[13px] font-semibold text-black/60">Recent Activity</div>
          <div className="px-4 pb-3">
            {!feed ? (
              <div className="py-4 text-center text-[13px] text-black/40">Loading…</div>
            ) : feed.length === 0 ? (
              <div className="py-4 text-center text-[13px] text-black/40">Nothing new yet</div>
            ) : (
              feed.map((ev) => (
                <div key={ev.id} className="py-2 flex items-start gap-2.5 border-t first:border-t-0 border-black/5">
                  <div className="text-[14px] w-6 flex-shrink-0 pt-0.5">{feedIcon(ev.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] leading-snug">
                      <span className="font-semibold">{ev.actorName}</span>
                      <span className="text-black/70"> {ev.message}</span>
                    </div>
                    <div className="text-[11px] text-black/40 mt-0.5">{timeAgo(ev.ts)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </IPhoneShell>
  );
}

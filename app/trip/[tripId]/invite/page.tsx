"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, CopyIcon, ChevronRight } from "@/components/ui";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

function Avatar({ name }: { name: string }) {
  const initials = name.slice(0, 1).toUpperCase();
  return (
    <div className="h-8 w-8 rounded-full bg-black/10 flex items-center justify-center text-sm font-semibold">
      {initials}
    </div>
  );
}

export default function InvitePage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;

  const invite = useQuery(api.trips.getInviteForTrip, { tripId });
  const members = useQuery(api.members.list, { tripId });

  const code = invite?.code ?? "";
  const link = code ? `tripapp.io/join/${code.toLowerCase()}` : "";

  return (
    <IPhoneShell
      title="Invite Friends"
      backHref="/create"
      bottomNav={
        <div className="p-4 space-y-2 bg-[#F2F2F7] border-t border-black/5">
          <PrimaryButton href={`/trip/${params.tripId}`}>Done</PrimaryButton>
          <button className="w-full rounded-xl bg-white text-[#1E66FF] font-semibold py-3 text-[15px] border border-black/10">
            Add Contact
          </button>
        </div>
      }
    >
      <div className="p-4 space-y-4">
        <Card>
          <div className="px-4 pt-3 text-[13px] font-semibold text-black/60">Invite Link</div>
          <div className="px-4 pb-3">
            <div className="flex items-center gap-2 rounded-xl bg-[#F2F2F7] px-3 py-2 border border-black/5">
              <div className="text-[13px] text-black/70 truncate flex-1">{link || "…"}</div>
              <button
                className="px-3 py-1.5 rounded-lg bg-[#1E66FF] text-white text-[12px] font-semibold flex items-center gap-2"
                onClick={() => {
                  if (!link) return;
                  navigator.clipboard.writeText(link);
                }}
              >
                <CopyIcon /> Copy Link
              </button>
            </div>
          </div>

          <div className="px-4 pb-3">
            <div className="text-[13px] font-semibold text-black/60 mb-2">Invite by Email</div>
            <div className="rounded-2xl bg-white border border-black/5 overflow-hidden">
              {members?.slice(0, 3).map((m, idx) => (
                <div key={m.userId} className="px-4 py-3 flex items-center justify-between border-t first:border-t-0 border-black/5">
                  <div className="flex items-center gap-3">
                    <Avatar name={m.name} />
                    <div className="text-[15px]">
                      {m.name}{" "}
                      {idx === 0 ? <span className="text-[12px] text-blue-600 font-semibold">(Organizer)</span> : null}
                    </div>
                  </div>
                  <div className="text-green-600 font-semibold">✓</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </IPhoneShell>
  );
}

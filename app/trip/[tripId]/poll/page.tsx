"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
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
  const voteM = useMutation(api.polls.vote);
  const members = useQuery(api.members.list, { tripId });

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

  async function handleVote(choice: "yes" | "no") {
    if (!latest) return;
    const opt = choice === "yes" ? yesOpt : noOpt;
    if (!opt) return;
    await voteM({ pollId: latest.poll._id, userId, optionId: opt._id });
  }

  // Build per-member vote labels
  const memberVotes = useMemo(() => {
    if (!members || !latest) return [];
    return members.map((m) => {
      const optionId = latest.userVotes?.[m.userId];
      let answer: "yes" | "no" | null = null;
      if (optionId && yesOpt && optionId === yesOpt._id) answer = "yes";
      else if (optionId && noOpt && optionId === noOpt._id) answer = "no";
      return { userId: m.userId, name: m.name, answer };
    });
  }, [members, latest, yesOpt, noOpt]);

  const expired = !!endsAt && remaining === 0;
  const yesCount = yesOpt ? (latest?.counts?.[yesOpt._id] ?? 0) : 0;
  const noCount = noOpt ? (latest?.counts?.[noOpt._id] ?? 0) : 0;
  const totalVotes = yesCount + noCount;
  const majority: "yes" | "no" | "tie" | null =
    totalVotes === 0 ? null : yesCount === noCount ? "tie" : yesCount > noCount ? "yes" : "no";

  return (
    <IPhoneShell
      title="Quick Poll"
      backHref={`/trip/${tripId}`}
      bottomNav={<BottomNav tripId={tripId} active="poll" />}
    >
      <div className="p-4 space-y-4">
        {/* Poll card OR result card */}
        {expired ? (
          <div
            className="rounded-xl p-5 text-white"
            style={{ background: "linear-gradient(135deg, #0f3d87 0%, #1E66FF 100%)" }}
          >
            <div className="text-[10px] font-bold tracking-widest uppercase text-white/70 mb-1">Decision</div>
            <div className="text-[18px] font-bold leading-snug mb-4">
              {latest?.poll?.question ?? ""}
            </div>
            {majority === "tie" ? (
              <div className="bg-white/15 rounded-xl px-4 py-3 text-center">
                <div className="text-[11px] uppercase tracking-widest text-white/70 mb-1">Tie</div>
                <div className="text-[20px] font-extrabold">Split decision</div>
                <div className="text-[12px] text-white/70 mt-1">
                  {yesCount} Yes · {noCount} No
                </div>
              </div>
            ) : majority === null ? (
              <div className="bg-white/15 rounded-xl px-4 py-3 text-center">
                <div className="text-[16px] font-bold">No votes cast</div>
              </div>
            ) : (
              <div className="bg-white/15 rounded-xl px-4 py-3 text-center">
                <div className="text-[11px] uppercase tracking-widest text-white/70 mb-1">Majority</div>
                <div className="text-[28px] font-extrabold capitalize">{majority}</div>
                <div className="text-[12px] text-white/70 mt-1">
                  {majority === "yes" ? yesCount : noCount} of {totalVotes} voted
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 border border-black/5 p-4">
            <div className="text-[11px] font-bold tracking-widest uppercase text-blue-600 mb-2">
              ⚡ Time-sensitive · {mmss(remaining)} left
            </div>
            <div className="text-[20px] font-extrabold text-black leading-snug mb-4">
              {latest?.poll?.question ?? "Leave now for the station?"}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => handleVote("yes")}
                className="py-4 rounded-xl bg-[#1E66FF] text-white font-extrabold text-[18px] active:scale-95 transition-transform"
              >
                Yes
              </button>
              <button
                onClick={() => handleVote("no")}
                className="py-4 rounded-xl bg-gray-200 text-gray-700 font-extrabold text-[18px] active:scale-95 transition-transform"
              >
                No
              </button>
            </div>

            <div className="rounded-xl border border-black/10 bg-white py-3 text-center font-extrabold text-[22px] text-gray-700 tracking-widest">
              {mmss(remaining)}
            </div>
          </div>
        )}

        {/* Live votes feed */}
        <div className="rounded-xl bg-white border border-black/5 p-4">
          <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">
            Live Votes · {memberVotes.length} Members
          </div>
          <div className="space-y-2">
            {memberVotes.map((m) => (
              <div key={m.userId} className="flex items-center justify-between py-1 border-b border-black/5 last:border-b-0">
                <span className="text-[13px] font-medium text-black/70">
                  {m.name}{m.userId === userId ? " (You)" : ""}
                </span>
                {m.answer === "yes" ? (
                  <span className="text-[12px] font-bold text-blue-600">Yes ✓</span>
                ) : m.answer === "no" ? (
                  <span className="text-[12px] font-bold text-gray-400">No</span>
                ) : (
                  <span className="text-[12px] text-amber-500">Voting…</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </IPhoneShell>
  );
}

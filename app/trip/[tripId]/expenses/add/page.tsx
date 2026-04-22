"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AddExpensePage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const router = useRouter();
  const { userId } = useLocalUser();

  const members = useQuery(api.members.list, { tripId });
  const add = useMutation(api.expenses.add);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState<string>("");
  const [participants, setParticipants] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Default paidBy = current user, participants = everyone
  useEffect(() => {
    if (!paidBy && userId) setPaidBy(userId);
  }, [userId, paidBy]);

  useEffect(() => {
    if (members && participants.size === 0) {
      setParticipants(new Set(members.map((m) => m.userId)));
    }
  }, [members, participants.size]);

  function toggleParticipant(uId: string) {
    const next = new Set(participants);
    if (next.has(uId)) next.delete(uId);
    else next.add(uId);
    setParticipants(next);
  }

  const amountNum = parseFloat(amount);
  const valid = title.trim().length > 0 && !isNaN(amountNum) && amountNum > 0 && paidBy && participants.size > 0;

  async function submit() {
    if (!valid) return;
    setBusy(true);
    setErr(null);
    try {
      await add({
        tripId,
        title: title.trim(),
        amount: amountNum,
        paidBy,
        participantIds: Array.from(participants),
      });
      router.push(`/trip/${tripId}/expenses`);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to add expense");
    } finally {
      setBusy(false);
    }
  }

  return (
    <IPhoneShell title="Add Expense" backHref={`/trip/${tripId}/expenses`}>
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow label="Title" value={title} onChange={setTitle} placeholder="e.g. Dinner at Le Bistro" />
          <InputRow label="Amount" value={amount} onChange={setAmount} placeholder="0.00" type="number" />
        </Card>

        <div>
          <div className="text-[11px] font-bold tracking-widest uppercase text-black/40 mb-2 px-1">Paid by</div>
          <Card>
            {(members ?? []).map((m, idx) => (
              <button
                key={m.userId}
                onClick={() => setPaidBy(m.userId)}
                className={`w-full px-4 py-3 flex items-center justify-between ${
                  idx !== 0 ? "border-t border-black/5" : ""
                }`}
              >
                <span className="text-[14px] font-semibold">
                  {m.name}{m.userId === userId ? " (You)" : ""}
                </span>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paidBy === m.userId ? "bg-[#1E66FF] border-[#1E66FF]" : "border-black/20"
                  }`}
                >
                  {paidBy === m.userId && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </Card>
        </div>

        <div>
          <div className="text-[11px] font-bold tracking-widest uppercase text-black/40 mb-2 px-1">
            Split between · {participants.size} {participants.size === 1 ? "person" : "people"}
          </div>
          <Card>
            {(members ?? []).map((m, idx) => {
              const checked = participants.has(m.userId);
              return (
                <button
                  key={m.userId}
                  onClick={() => toggleParticipant(m.userId)}
                  className={`w-full px-4 py-3 flex items-center justify-between ${
                    idx !== 0 ? "border-t border-black/5" : ""
                  }`}
                >
                  <span className="text-[14px] font-semibold">
                    {m.name}{m.userId === userId ? " (You)" : ""}
                  </span>
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      checked ? "bg-[#1E66FF] border-[#1E66FF]" : "border-black/20"
                    }`}
                  >
                    {checked && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </Card>
          {valid && (
            <div className="text-[12px] text-black/50 mt-2 px-1">
              Each person pays ≈ {(amountNum / participants.size).toFixed(2)}
            </div>
          )}
        </div>

        <PrimaryButton onClick={submit} disabled={!valid || busy}>
          {busy ? "Adding…" : "Add Expense"}
        </PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

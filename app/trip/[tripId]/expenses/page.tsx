"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { useLocalUser } from "@/components/useLocalUser";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";
import Link from "next/link";

function iconFor(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("train") || t.includes("rail")) return "🚆";
  if (t.includes("flight") || t.includes("plane") || t.includes("air")) return "✈️";
  if (t.includes("hotel") || t.includes("stay") || t.includes("airbnb")) return "🏨";
  if (t.includes("dinner") || t.includes("lunch") || t.includes("food") || t.includes("restaurant")) return "🍽️";
  if (t.includes("taxi") || t.includes("uber") || t.includes("cab")) return "🚕";
  if (t.includes("coffee") || t.includes("cafe")) return "☕";
  return "💶";
}

export default function ExpensesPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const data = useQuery(api.expenses.summary, { tripId, userId });
  const settle = useQuery(api.expenses.settlements, { tripId, userId });

  const currency = data?.currency ?? "€";
  const total = data?.total ?? 0;
  const perPerson = data?.perPerson ?? 0;
  const youOwe = data?.youOwe ?? 0;
  const expenses = data?.expenses ?? [];

  const fmt = (n: number) => `${currency}${Math.round(n)}`;

  return (
    <IPhoneShell
      title="Expenses"
      backHref={`/trip/${tripId}`}
      right={
        <Link href={`/trip/${tripId}/expenses/add`} className="text-blue-600 font-semibold text-[13px]">
          + Add
        </Link>
      }
      bottomNav={<BottomNav tripId={tripId} active="expenses" />}
    >
      <div className="p-4 space-y-4">
        {/* Summary card */}
        <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg, #0f3d87 0%, #1E66FF 100%)" }}>
          <div className="text-[11px] text-white/60 uppercase tracking-widest mb-1">Trip Total</div>
          <div className="text-[34px] font-extrabold text-white tracking-tight mb-4">{fmt(total)}</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/15 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-white/60 mb-1">Per Person</div>
              <div className="text-[17px] font-bold text-white">{fmt(perPerson)}</div>
            </div>
            <div className="bg-white/15 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-white/60 mb-1">You Owe</div>
              <div className="text-[17px] font-bold text-white">{fmt(youOwe)}</div>
            </div>
          </div>
        </div>

        {/* Expense list */}
        <div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">Expense List</div>
          <div className="space-y-2">
            {expenses.length === 0 ? (
              <div className="text-center py-6 text-[13px] text-black/40 bg-white rounded-xl border border-black/5">
                No expenses yet. Tap + Add to get started.
              </div>
            ) : (
              expenses.map((e: any) => (
                <div key={e._id} className="flex items-center gap-3 bg-white rounded-xl border border-black/5 px-4 py-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-[16px] flex-shrink-0">
                    {iconFor(e.title)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-black">{e.title}</div>
                    <div className="text-[11px] text-black/40 mt-0.5 truncate">
                      Paid by {e.paidByName} · Split: {e.splitLabel}
                    </div>
                  </div>
                  <div className="text-[14px] font-bold text-black flex-shrink-0">
                    {e.currency}{Math.round(e.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Settle up */}
        {(settle && (settle.youOwe.length > 0 || settle.owedToYou.length > 0)) ? (
          <div>
            <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">Settle Up</div>
            <div className="space-y-2">
              {settle.youOwe.map((row, i) => (
                <div key={`owe-${i}`} className="flex justify-between items-center bg-red-50 rounded-xl px-4 py-3">
                  <span className="text-[13px] font-semibold text-red-600">You owe {row.name}</span>
                  <span className="text-[13px] font-bold text-red-600">{currency}{Math.round(row.amount)}</span>
                </div>
              ))}
              {settle.owedToYou.map((row, i) => (
                <div key={`owed-${i}`} className="flex justify-between items-center bg-green-50 rounded-xl px-4 py-3">
                  <span className="text-[13px] font-semibold text-green-700">{row.name} owes you</span>
                  <span className="text-[13px] font-bold text-green-700">{currency}{Math.round(row.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : expenses.length > 0 ? (
          <div className="text-center py-3 text-[12px] text-black/40">All settled up 🎉</div>
        ) : null}
      </div>
    </IPhoneShell>
  );
}

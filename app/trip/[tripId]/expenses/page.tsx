"use client";

import IPhoneShell from "@/components/IPhoneShell";
import BottomNav from "@/components/BottomNav";
import { useLocalUser } from "@/components/useLocalUser";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";

const EXPENSE_ITEMS = [
  { icon: "🚆", name: "Train Tickets", sub: "Paid by Alice · Split: Everyone", amount: "€130" },
  { icon: "🏨", name: "Hotel (2 nights)", sub: "Paid by Emma · Split: Everyone", amount: "€280" },
  { icon: "🍽️", name: "Dinner Night 1", sub: "Paid by Jason · Split: 4 people", amount: "€130" },
];

export default function ExpensesPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const data = useQuery(api.expenses.summary, { tripId, userId });

  const currency = data?.currency ?? "€";
  const total = data?.total ?? 0;
  const perPerson = data?.perPerson ?? 0;
  const youOwe = data?.youOwe ?? 0;

  const fmt = (n: number) => `${currency}${Math.round(n)}`;

  return (
    <IPhoneShell
      title="Expenses"
      backHref={`/trip/${tripId}`}
      right={<span className="text-blue-600 font-semibold text-[13px]">+ Add</span>}
      bottomNav={<BottomNav tripId={tripId} active="expenses" />}
    >
      <div className="p-4 space-y-4">
        {/* Summary card */}
        <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg, #0f3d87 0%, #1E66FF 100%)" }}>
          <div className="text-[11px] text-white/60 uppercase tracking-widest mb-1">Trip Total</div>
          <div className="text-[34px] font-extrabold text-white tracking-tight mb-4">
            {fmt(total || 540)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/15 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-white/60 mb-1">Per Person</div>
              <div className="text-[17px] font-bold text-white">{fmt(perPerson || 135)}</div>
            </div>
            <div className="bg-white/15 rounded-xl px-3 py-2.5">
              <div className="text-[10px] text-white/60 mb-1">You Owe</div>
              <div className="text-[17px] font-bold text-white">{fmt(youOwe || 45)}</div>
            </div>
          </div>
        </div>

        {/* Expense list */}
        <div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">Expense List</div>
          <div className="space-y-2">
            {EXPENSE_ITEMS.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-3 bg-white rounded-xl border border-black/5 px-4 py-3"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-[16px] flex-shrink-0">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-black">{item.name}</div>
                  <div className="text-[11px] text-black/40 mt-0.5 truncate">{item.sub}</div>
                </div>
                <div className="text-[14px] font-bold text-black flex-shrink-0">{item.amount}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Settle up */}
        <div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-black/40 mb-3">Settle Up</div>
          <div className="space-y-2">
            <div className="flex justify-between items-center bg-red-50 rounded-xl px-4 py-3">
              <span className="text-[13px] font-semibold text-red-600">You owe Tom</span>
              <span className="text-[13px] font-bold text-red-600">€20</span>
            </div>
            <div className="flex justify-between items-center bg-green-50 rounded-xl px-4 py-3">
              <span className="text-[13px] font-semibold text-green-700">Emma owes you</span>
              <span className="text-[13px] font-bold text-green-700">€25</span>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <button className="w-full rounded-xl bg-[#1E66FF] text-white font-semibold py-3 text-[15px]">
          Submit Expenses
        </button>
      </div>
    </IPhoneShell>
  );
}

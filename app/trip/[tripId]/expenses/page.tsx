"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card } from "@/components/ui";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="px-4 py-2 flex items-center justify-between">
      <div className="text-[13px] font-semibold text-black/60">{label}</div>
      <div className={emphasis ? "text-[14px] font-extrabold text-green-700" : "text-[14px] font-semibold"}>{value}</div>
    </div>
  );
}

function Item({
  title,
  subtitle,
  amount,
  amountTone = "green",
  icon,
}: {
  title: string;
  subtitle?: string;
  amount: string;
  amountTone?: "green" | "blue";
  icon: string;
}) {
  const tone = amountTone === "green" ? "text-green-700" : "text-blue-700";
  return (
    <div className="px-4 py-3 flex items-start justify-between border-t first:border-t-0 border-black/5">
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-xl bg-[#F2F2F7] flex items-center justify-center">{icon}</div>
        <div>
          <div className="text-[14px] font-semibold">{title}</div>
          {subtitle ? <div className="text-[12px] text-black/50 mt-0.5">{subtitle}</div> : null}
        </div>
      </div>
      <div className={`text-[14px] font-extrabold ${tone}`}>{amount}</div>
    </div>
  );
}

export default function ExpensesPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const data = useQuery(api.expenses.summary, { tripId, userId });
  const seed = useMutation(api.expenses.seedDemo);

  const currency = data?.currency ?? "€";
  const total = data?.total ?? 0;
  const perPerson = data?.perPerson ?? 0;
  const youOwe = data?.youOwe ?? 0;

  const euro = (n: number) => `${currency}${Math.round(n).toString()}`;

  return (
    <IPhoneShell title="Expenses" backHref={`/trip/${params.tripId}`}>
      <div className="p-4 space-y-4">
        <Card>
          <Row label="Total" value={euro(total)} />
          <Row label="Per Person" value={euro(perPerson)} />
          <Row label="You Owe" value={euro(youOwe)} emphasis />
        </Card>

        <Card>
          <div className="px-4 pt-3 text-[13px] font-semibold text-black/60">Expenses</div>
          <div className="mt-2">
            <Item
              title="Train Tickets"
              subtitle="Paid by Alice • Split: Everyone"
              amount="€130"
              amountTone="green"
              icon="🚆"
            />
            <Item title="You owe Tom" amount="€20" amountTone="blue" icon="📩" />
            <Item title="Emma owes you" amount="€25" amountTone="green" icon="💰" />
          </div>
        </Card>
      </div>
    </IPhoneShell>
  );
}

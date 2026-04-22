"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { Card, InputRow, PrimaryButton, ChevronRight } from "@/components/ui";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLocalUser } from "@/components/useLocalUser";
import { useRouter } from "next/navigation";
import { useState } from "react";

const CURRENCIES = [
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen" },
  { code: "INR", symbol: "₹", label: "Indian Rupee" },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function CreateTrip() {
  const router = useRouter();
  const { userId, name } = useLocalUser();
  const create = useMutation(api.trips.create);

  const [tripName, setTripName] = useState("Paris Adventure");
  const [destination, setDestination] = useState("Paris, France");
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(plusDaysISO(5));
  const [currencyCode, setCurrencyCode] = useState("EUR");
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const dateErr = new Date(endDate) < new Date(startDate) ? "End date must be after start date" : null;
  const valid = tripName.trim() && destination.trim() && startDate && endDate && !dateErr;

  const currency = CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];

  async function next() {
    if (!valid) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await create({
        userId,
        userName: name,
        name: tripName.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        currency: currencyCode,
      });
      router.push(`/trip/${res.tripId}/invite`);
    } catch (e: any) {
      setErr(e?.message ?? "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <IPhoneShell title="Create Trip" backHref="/">
      <div className="p-4 space-y-4">
        {err ? <div className="text-sm text-red-600">{err}</div> : null}

        <Card>
          <InputRow label="Trip Name" value={tripName} onChange={setTripName} />
          <InputRow label="Destination" value={destination} onChange={setDestination} />

          <div className="px-4 py-3 border-t border-black/5">
            <div className="text-[13px] font-semibold text-black/60 mb-2">Dates</div>
            <div className="flex gap-2">
              <div className="flex-1">
                <div className="text-[11px] text-black/40 mb-1">Start</div>
                <input
                  type="date"
                  value={startDate}
                  min={todayISO()}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-black/10 px-3 py-2 text-[14px] bg-white focus:outline-none focus:border-[#1E66FF]"
                />
              </div>
              <div className="flex-1">
                <div className="text-[11px] text-black/40 mb-1">End</div>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-black/10 px-3 py-2 text-[14px] bg-white focus:outline-none focus:border-[#1E66FF]"
                />
              </div>
            </div>
            {dateErr && <div className="text-[11px] text-red-600 mt-1.5">{dateErr}</div>}
          </div>

          <button
            onClick={() => setShowCurrencyPicker((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between border-t border-black/5"
          >
            <span className="text-[13px] font-semibold text-black/60">Currency</span>
            <span className="flex items-center gap-2 text-[15px]">
              {currency.symbol} {currency.code} {currency.label}
              <ChevronRight />
            </span>
          </button>
          {showCurrencyPicker && (
            <div className="border-t border-black/5 bg-black/[.02]">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    setCurrencyCode(c.code);
                    setShowCurrencyPicker(false);
                  }}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-[14px] ${
                    c.code === currencyCode ? "text-[#1E66FF] font-semibold" : "text-black/70"
                  }`}
                >
                  <span>{c.symbol} {c.code} {c.label}</span>
                  {c.code === currencyCode && <span>✓</span>}
                </button>
              ))}
            </div>
          )}
        </Card>

        <PrimaryButton onClick={next} disabled={!valid || busy}>
          {busy ? "Creating…" : "Next"}
        </PrimaryButton>
      </div>
    </IPhoneShell>
  );
}

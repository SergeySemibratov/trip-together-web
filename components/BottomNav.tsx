import Link from "next/link";

type Tab = "home" | "itinerary" | "poll" | "expenses";

function HomeIcon({ active }: { active: boolean }) {
  const c = active ? "#1E66FF" : "#9ca3af";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke={c} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function ItineraryIcon({ active }: { active: boolean }) {
  const c = active ? "#1E66FF" : "#9ca3af";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" stroke={c} strokeWidth="2" />
      <path d="M8 2v4M16 2v4M3 10h18" stroke={c} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PollIcon({ active }: { active: boolean }) {
  const c = active ? "#1E66FF" : "#9ca3af";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke={c} strokeWidth="2" />
      <path d="M9 12l2 2 4-4" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExpensesIcon({ active }: { active: boolean }) {
  const c = active ? "#1E66FF" : "#9ca3af";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" stroke={c} strokeWidth="2" />
      <path d="M2 10h20" stroke={c} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function BottomNav({ tripId, active }: { tripId: string; active: Tab }) {
  const tabs: { key: Tab; label: string; href: string; icon: (a: boolean) => React.ReactNode }[] = [
    { key: "home", label: "Home", href: `/trip/${tripId}`, icon: (a) => <HomeIcon active={a} /> },
    { key: "itinerary", label: "Itinerary", href: `/trip/${tripId}/itinerary`, icon: (a) => <ItineraryIcon active={a} /> },
    { key: "poll", label: "Poll", href: `/trip/${tripId}/activity-poll`, icon: (a) => <PollIcon active={a} /> },
    { key: "expenses", label: "Expenses", href: `/trip/${tripId}/expenses`, icon: (a) => <ExpensesIcon active={a} /> },
  ];

  return (
    <div className="border-t border-black/5 bg-white flex">
      {tabs.map((t) => {
        const isActive = t.key === active;
        return (
          <Link
            key={t.key}
            href={t.href}
            className={`flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-semibold ${isActive ? "text-[#1E66FF]" : "text-gray-400"}`}
          >
            {t.icon(isActive)}
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}

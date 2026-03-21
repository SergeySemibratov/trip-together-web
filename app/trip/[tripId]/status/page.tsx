"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { useLocalUser } from "@/components/useLocalUser";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useParams } from "next/navigation";

function StatusButton({
  label,
  color,
  icon,
  onClick,
}: {
  label: string;
  color: "green" | "blue" | "red";
  icon: React.ReactNode;
  onClick: () => void;
}) {
  const bg = color === "green" ? "bg-[#16A34A]" : color === "blue" ? "bg-[#1E66FF]" : "bg-[#EF4444]";
  return (
    <button onClick={onClick} className={`w-full rounded-2xl ${bg} text-white py-4 px-4 flex items-center gap-3 shadow-sm`}>
      <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">{icon}</div>
      <div className="font-semibold text-[15px]">{label}</div>
    </button>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path d="m6.5 10.5 2.2 2.2 4.8-6.2" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function WaitIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path d="M10 5v6l4 2" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" stroke="white" strokeWidth="1.8" opacity="0.7"/>
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path d="M10 2 2 18h16L10 2Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M10 7v4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10 14h.01" stroke="white" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
}

export default function StatusPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId as any;
  const { userId } = useLocalUser();

  const setStatus = useMutation(api.status.set);

  return (
    <IPhoneShell title="Live Status" backHref={`/trip/${params.tripId}`}>
      <div className="p-4 space-y-3">
        <StatusButton label="Ready to Move" color="green" icon={<CheckIcon />} onClick={() => void setStatus({ tripId, userId, status: "ready" })} />
        <StatusButton label="Okay to Wait" color="blue" icon={<WaitIcon />} onClick={() => void setStatus({ tripId, userId, status: "wait" })} />
        <StatusButton label="Need a Break" color="red" icon={<AlertIcon />} onClick={() => void setStatus({ tripId, userId, status: "break" })} />

        <div className="pt-2 text-center">
          <a href={`/trip/${params.tripId}`} className="text-blue-600 font-semibold text-[13px]">
            See Group Status &gt;
          </a>
        </div>
      </div>
    </IPhoneShell>
  );
}

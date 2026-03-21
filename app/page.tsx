"use client";

import IPhoneShell from "@/components/IPhoneShell";
import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { useRouter } from "next/navigation";

export default function Welcome() {
  const router = useRouter();

  return (
    <IPhoneShell background="blueHero">
      <div className="h-full flex flex-col">
        <div className="px-6 pt-10 text-white">
          <div className="text-[30px] font-extrabold leading-tight">Plan Together,</div>
          <div className="text-[30px] font-extrabold leading-tight">Travel Better</div>
        </div>

        <div className="mt-4">
          <svg viewBox="0 0 390 420" className="w-full h-[420px]" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1B64D8"/>
      <stop offset="70%" stopColor="#76B8FF"/>
      <stop offset="100%" stopColor="#BEE6FF"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="390" height="420" fill="url(#sky)"/>
  <g fill="#ffffff" opacity="0.55">
    <path d="M65 95c12 0 20 6 22 14 10-2 18 4 19 12 0 10-9 18-20 18H40c-11 0-20-8-20-18 0-9 7-16 16-18 2-5 9-8 19-8z"/>
    <path d="M310 120c11 0 18 5 20 12 9-2 16 3 17 10 0 9-8 16-18 16h-44c-10 0-18-7-18-16 0-8 6-14 14-16 2-4 8-6 17-6z"/>
    <path d="M235 70c9 0 15 4 16 10 7-1 12 3 13 8 0 7-6 13-14 13h-32c-8 0-14-6-14-13 0-6 4-11 11-12 2-3 6-6 14-6z"/>
  </g>

  <g fill="#0B3B8A" opacity="0.25">
    <rect x="0" y="330" width="390" height="90"/>
    <rect x="28" y="300" width="40" height="120"/>
    <rect x="76" y="315" width="28" height="105"/>
    <rect x="118" y="290" width="52" height="130"/>
    <rect x="176" y="310" width="34" height="110"/>
    <rect x="222" y="295" width="46" height="125"/>
    <rect x="274" y="308" width="30" height="112"/>
    <rect x="310" y="292" width="52" height="128"/>
  </g>
 
  <g fill="none" stroke="#073B87" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.75">
    <path d="M195 115 150 330h90L195 115Z"/>
    <path d="M165 190h60"/>
    <path d="M158 230h74"/>
    <path d="M150 330h90"/>
    <path d="M195 90v25"/>
    <path d="M180 330l15-55 15 55"/>
  </g>
</svg>

        </div>

        <div className="mt-auto px-6 pb-8 pt-5 space-y-3 bg-white rounded-t-[24px] shadow-[0_-8px_20px_rgba(0,0,0,0.08)]">
          <PrimaryButton onClick={() => router.push("/join")}>Join Trip</PrimaryButton>
          <SecondaryButton onClick={() => router.push("/create")}>Create Trip</SecondaryButton>
        </div>
      </div>
    </IPhoneShell>
  );
}

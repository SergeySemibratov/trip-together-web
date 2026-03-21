import { ReactNode } from "react";

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6">
      <div className="w-[390px] max-w-full rounded-[28px] border border-black/10 shadow-xl overflow-hidden bg-white/95">
        <div className="h-10 bg-black/5 flex items-center justify-center text-xs text-black/60">
          Trip Together (demo)
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

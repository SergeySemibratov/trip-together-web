import Link from "next/link";
import { ReactNode } from "react";

function IconBack() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 15L7.5 10l5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatusBar() {
  return (
    <div className="h-7 px-4 flex items-center justify-between text-[12px] text-black/90">
      <div className="font-semibold">9:41</div>
      <div className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-4 rounded-[3px] border border-black/40 relative">
          <span className="absolute left-[2px] top-[2px] bottom-[2px] w-[9px] bg-black/80 rounded-[2px]" />
          <span className="absolute -right-[2.5px] top-[4px] h-[5px] w-[2px] bg-black/40 rounded" />
        </span>
        <span className="inline-block">
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
            <path d="M1 10h2M1 7h6M1 4h10M1 1h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

export default function IPhoneShell({
  title,
  backHref,
  right,
  children,
  background = "default",
  bottomNav,
}: {
  title?: string;
  backHref?: string;
  right?: ReactNode;
  children: ReactNode;
  background?: "default" | "blueHero";
  bottomNav?: ReactNode;
}) {
  const bg = background === "blueHero" ? "linear-gradient(180deg, #1B64D8 0%, #9ED2FF 65%, #BEE6FF 100%)" : "#F2F2F7";

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#E9EFF8]">
      <div className="w-[390px] max-w-full h-[844px] rounded-[36px] border border-black/10 shadow-2xl overflow-hidden bg-white flex flex-col">
        <StatusBar />

        {title ? (
          <div className="h-12 px-3 flex items-center justify-center relative border-b border-black/5 bg-white flex-shrink-0">
            {backHref ? (
              <Link href={backHref} className="absolute left-3 text-blue-600 flex items-center gap-1">
                <IconBack />
              </Link>
            ) : null}
            <div className="font-semibold text-[16px] text-black">{title}</div>
            {right ? <div className="absolute right-3">{right}</div> : null}
          </div>
        ) : null}

        <div className="flex-1 overflow-auto" style={{ background: bg }}>{children}</div>

        {bottomNav ? <div className="flex-shrink-0">{bottomNav}</div> : null}
      </div>
    </div>
  );
}

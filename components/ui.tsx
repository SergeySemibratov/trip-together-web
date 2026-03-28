import Link from "next/link";
import { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl bg-white shadow-sm border border-black/5">{children}</div>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <div className="text-[13px] font-semibold text-black/60 px-4 pt-3">{children}</div>;
}

export function InputRow({
  label,
  value,
  onChange,
  placeholder,
  right,
  type = "text",
  readOnly,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  right?: ReactNode;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="px-4 py-3 flex items-center justify-between gap-3 border-t first:border-t-0 border-black/5">
      <div className="min-w-[92px] text-[13px] font-semibold text-black/60">{label}</div>
      <div className="flex-1">
        <input
          className="w-full bg-transparent text-[15px] text-black outline-none placeholder:text-black/30"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          type={type}
          readOnly={readOnly}
        />
      </div>
      {right ? <div className="text-black/35">{right}</div> : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  href,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}) {
  const cls = `w-full block text-center rounded-xl bg-[#1E66FF] text-white font-semibold py-3 text-[16px] ${
    disabled ? "opacity-60 pointer-events-none" : ""
  }`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  href,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const cls = "w-full rounded-xl bg-white text-[#1E66FF] font-semibold py-3 text-[16px] border border-black/10";
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button onClick={onClick} className={cls}>{children}</button>;
}

export function SmallButton({
  children,
  href,
  onClick,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  const cls = "flex-1 rounded-lg bg-[#1E66FF] text-white font-semibold py-2 text-[13px] flex items-center justify-center gap-2";
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button onClick={onClick} className={cls}>{children}</button>;
}

export function SmallButtonOutline({
  children,
  href,
  onClick,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  const cls = "flex-1 rounded-lg bg-white text-[#1E66FF] font-semibold py-2 text-[13px] border border-black/10 flex items-center justify-center gap-2";
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button onClick={onClick} className={cls}>{children}</button>;
}

export function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 15l5-5-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6 2v3M14 2v3M3.5 7h13M4.5 4.5h11A2 2 0 0 1 17.5 6.5v10A2 2 0 0 1 15.5 18.5h-11A2 2 0 0 1 2.5 16.5v-10A2 2 0 0 1 4.5 4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7 7h9v11H7V7Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 13H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function CheckCircle() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" fill="#16A34A" opacity="0.15"/>
      <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" stroke="#16A34A" strokeWidth="1.6"/>
      <path d="m6.8 10.2 2 2 4.4-5" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function XCircle() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" fill="#EF4444" opacity="0.12"/>
      <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" stroke="#EF4444" strokeWidth="1.6"/>
      <path d="M7 7l6 6M13 7l-6 6" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

import type { ReactNode } from "react";

type StatusPillProps = {
  children: ReactNode;
  tone: "sky" | "emerald" | "amber" | "rose" | "slate";
};

const toneMap: Record<StatusPillProps["tone"], string> = {
  sky: "border-sky-200 bg-sky-50 text-sky-700",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  rose: "border-rose-200 bg-rose-50 text-rose-700",
  slate: "border-slate-200 bg-slate-100 text-slate-700",
};

export function StatusPill({ children, tone }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${toneMap[tone]}`}
    >
      {children}
    </span>
  );
}

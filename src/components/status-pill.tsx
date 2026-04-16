import type { ReactNode } from "react";

type StatusPillProps = {
  children: ReactNode;
  tone: "sky" | "emerald" | "amber" | "rose" | "slate" | "indigo";
  live?: boolean;
};

const toneMap: Record<StatusPillProps["tone"], { bg: string; border: string; color: string }> = {
  sky:     { bg: "rgba(14,165,233,0.07)",  border: "rgba(14,165,233,0.22)",  color: "#0369a1" },
  emerald: { bg: "rgba(16,185,129,0.07)",  border: "rgba(16,185,129,0.22)",  color: "#065f46" },
  amber:   { bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.24)",  color: "#92400e" },
  rose:    { bg: "rgba(244,63,94,0.07)",   border: "rgba(244,63,94,0.22)",   color: "#9f1239" },
  slate:   { bg: "rgba(100,116,139,0.07)", border: "rgba(100,116,139,0.18)", color: "#475569" },
  indigo:  { bg: "rgba(99,102,241,0.07)",  border: "rgba(99,102,241,0.22)",  color: "#3730a3" },
};

export function StatusPill({ children, tone, live }: StatusPillProps) {
  const { bg, border, color } = toneMap[tone];
  return (
    <span
      className="inline-flex items-center gap-[5px] rounded-full"
      style={{
        background: bg,
        border: `1px solid ${border}`,
        color,
        padding: "3px 10px",
        fontSize: "0.625rem",
        fontWeight: 700,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {live && <span className="live-dot" style={{ width: 5, height: 5 }} />}
      {children}
    </span>
  );
}

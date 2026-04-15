type MetricCardProps = {
  title: string;
  value: string;
  detail: string;
  tone: "sky" | "rose" | "amber" | "emerald";
};

const toneMap: Record<MetricCardProps["tone"], string> = {
  sky: "border-sky-200 bg-sky-50 text-sky-950",
  rose: "border-rose-200 bg-rose-50 text-rose-950",
  amber: "border-amber-200 bg-amber-50 text-amber-950",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-950",
};

export function MetricCard({ title, value, detail, tone }: MetricCardProps) {
  return (
    <div
      className={`rounded-[1.5rem] border p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] ${toneMap[tone]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-70">
        {title}
      </p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-3 text-sm leading-7 opacity-80">{detail}</p>
    </div>
  );
}

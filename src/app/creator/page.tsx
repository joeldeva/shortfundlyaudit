import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { StatusPill } from "@/components/status-pill";
import { getDashboardData } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function CreatorPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  const data = await getDashboardData({ mode: "mock", source: "recent" });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[1.5rem] border border-white/70 bg-white/90 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">
              Creator dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">
              Welcome {session.user.name ?? session.user.email}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              This route is protected. Use it for creator-only exports, account tools,
              and future media operations.
            </p>
          </div>
          <StatusPill tone="emerald">Protected route</StatusPill>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Average score</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {data.summary.averageScore}/100
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Flagged titles</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {data.summary.flaggedTitles}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Ready to publish</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {data.summary.readyToPublish}
          </p>
        </div>
      </section>

      <section className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/api/export/report?mode=mock&source=recent"
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Download PDF report
          </Link>
          <Link
            href="/"
            className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-400"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import type { Session } from "next-auth";
import { signInWithGoogle, signOutUser } from "@/lib/auth-actions";

type NavBarProps = {
  session: Session | null;
  googleReady: boolean;
  modeUsed: "mock" | "live";
  isLive: boolean;
};

export function NavBar({ session, googleReady, modeUsed, isLive }: NavBarProps) {
  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: "rgba(244,245,247,0.85)",
        borderBottom: "1px solid rgba(15,23,42,0.07)",
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        boxShadow: "0 1px 0 rgba(15,23,42,0.04)",
      }}
    >
      <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Wordmark */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span
            className="flex h-[28px] w-[28px] items-center justify-center rounded-[8px] text-white shrink-0"
            style={{
              background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              boxShadow: "0 2px 8px rgba(37,99,235,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
              fontSize: "0.65rem",
              fontWeight: 800,
              letterSpacing: "0.02em",
            }}
            aria-hidden="true"
          >
            SF
          </span>
          <span
            className="hidden sm:block font-semibold text-slate-800"
            style={{ fontSize: "0.875rem", letterSpacing: "-0.01em" }}
          >
            Shortfundly OTT Audit
          </span>
        </Link>

        {/* Live / Mock badge */}
        <div className="flex items-center">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-[5px]"
            style={{
              background: isLive ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)",
              border: `1px solid ${isLive ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`,
              color: isLive ? "#065f46" : "#92400e",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            {isLive && <span className="live-dot" style={{ width: 5, height: 5 }} />}
            {modeUsed === "live" ? "Live API" : "Mock Mode"}
          </span>
        </div>

        {/* Auth area */}
        <div className="flex items-center gap-2 shrink-0">
          {session?.user ? (
            <>
              <span
                className="hidden sm:block text-slate-500 font-medium"
                style={{ fontSize: "0.8rem" }}
              >
                {session.user.name ?? session.user.email}
              </span>
              <Link
                href="/creator"
                className="btn btn-primary"
                style={{ padding: "0.4rem 0.85rem", fontSize: "0.775rem" }}
              >
                Dashboard
              </Link>
              <form action={signOutUser}>
                <button
                  type="submit"
                  className="btn btn-secondary"
                  style={{ padding: "0.4rem 0.85rem", fontSize: "0.775rem" }}
                >
                  Sign out
                </button>
              </form>
            </>
          ) : googleReady ? (
            <form action={signInWithGoogle}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: "0.4rem 0.9rem", fontSize: "0.775rem" }}
              >
                Sign in with Google
              </button>
            </form>
          ) : (
            <span
              className="rounded-full px-3 py-1 font-medium"
              style={{
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.25)",
                color: "#92400e",
                fontSize: "0.75rem",
              }}
            >
              Auth not configured
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

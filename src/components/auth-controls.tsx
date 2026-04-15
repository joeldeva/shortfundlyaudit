import Link from "next/link";
import type { Session } from "next-auth";

import { signInWithGoogle, signOutUser } from "@/lib/auth-actions";

type AuthControlsProps = {
  session: Session | null;
  googleReady: boolean;
};

export function AuthControls({ session, googleReady }: AuthControlsProps) {
  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
          Signed in as {session.user.name ?? session.user.email ?? "creator"}
        </div>
        <Link
          href="/creator"
          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Creator dashboard
        </Link>
        <form action={signOutUser}>
          <button
            type="submit"
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:border-slate-400"
          >
            Sign out
          </button>
        </form>
      </div>
    );
  }

  if (!googleReady) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-900">
        Google sign-in is scaffolded, but `AUTH_GOOGLE_ID` and
        `AUTH_GOOGLE_SECRET` still need to be added.
      </div>
    );
  }

  return (
    <form action={signInWithGoogle}>
      <button
        type="submit"
        className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        Continue with Google
      </button>
    </form>
  );
}

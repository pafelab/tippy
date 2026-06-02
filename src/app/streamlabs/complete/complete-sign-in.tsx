"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function CompleteSignIn({ token }: { token: string }) {
  const router = useRouter();
  const ran = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // StrictMode mounts twice in dev; the token is single-use, so guard it.
    if (ran.current) return;
    ran.current = true;

    (async () => {
      const res = await signIn("streamlabs", { token, redirect: false });
      if (res?.error) {
        setFailed(true);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    })();
  }, [token, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      {failed ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-rose-600">
            We couldn&apos;t finish signing you in with Streamlabs.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl bg-gradient-to-r from-brand to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/10 transition-all hover:from-brand-dark hover:to-violet-700"
          >
            Back to login
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-slate-500">
          <svg className="h-6 w-6 animate-spin text-brand" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-medium">Finishing sign in…</span>
        </div>
      )}
    </div>
  );
}

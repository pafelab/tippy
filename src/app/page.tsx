import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 bg-grid-pattern px-4 py-16 text-center sm:px-6 lg:px-8">
      {/* Ambient decorative glowing blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-violet-300 rounded-full blur-[90px] opacity-[0.25] mix-blend-multiply animate-ambient-glow" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] bg-indigo-300 rounded-full blur-[90px] opacity-[0.25] mix-blend-multiply animate-ambient-glow-delayed" />

      {/* Landing page content card */}
      <div className="relative z-10 max-w-3xl space-y-10">
        
        {/* Brand Logo header */}
        <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/50 bg-white/40 px-4 py-2 shadow-md shadow-brand/5 backdrop-blur-md">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand to-violet-500 text-white shadow-md shadow-brand/10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current" viewBox="0 0 24 24">
              <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5 67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <span className="text-lg font-black tracking-tight bg-gradient-to-r from-brand to-violet-600 bg-clip-text text-transparent">
            Tippy
          </span>
        </div>

        {/* Hero title */}
        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tight text-slate-800 sm:text-6xl">
            PromptPay donations,
            <span className="block mt-2 bg-gradient-to-r from-brand to-violet-600 bg-clip-text text-transparent">
              straight to your bank.
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-500 leading-relaxed">
            Accept direct tips and show real-time alerts on your stream overlay.
            Money goes directly to you — Tippy never holds your funds.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/register"
            className="rounded-xl bg-gradient-to-r from-brand to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition-all duration-200 hover:shadow-brand/35 hover:from-brand-dark hover:to-violet-700 active:scale-[0.98]"
          >
            Create your page
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-slate-200 bg-white/70 px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 active:scale-[0.98]"
          >
            Sign in
          </Link>
        </div>

        {/* Simple Features grid */}
        <div className="grid gap-6 border-t border-slate-200/50 pt-12 text-left sm:grid-cols-3">
          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-brand">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0ZM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
            <h3 className="font-bold text-slate-700 text-sm">Personal tip page</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Create a custom URL page matching your branding for donors to tip easily.</p>
          </div>

          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
              </svg>
            </div>
            <h3 className="font-bold text-slate-700 text-sm">100% Direct Payouts</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Tips go instantly from the donor's bank app directly to your PromptPay account.</p>
          </div>

          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
              </svg>
            </div>
            <h3 className="font-bold text-slate-700 text-sm">On-Stream alerts</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Connect to Streamlabs overlay and show popups instantly when a tip is confirmed.</p>
          </div>
        </div>

      </div>
    </main>
  );
}

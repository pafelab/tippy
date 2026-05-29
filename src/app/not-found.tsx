import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 bg-grid-pattern px-4 py-12 sm:px-6 lg:px-8">
      {/* Ambient decorative glowing blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-violet-300 rounded-full blur-[80px] opacity-[0.25] mix-blend-multiply animate-ambient-glow" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] bg-indigo-300 rounded-full blur-[80px] opacity-[0.25] mix-blend-multiply animate-ambient-glow-delayed" />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/40 bg-white/70 p-8 text-center shadow-2xl backdrop-blur-xl">
        {/* Brand header */}
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-brand to-violet-500 text-white shadow-lg shadow-brand/20 transition-transform duration-300 group-hover:scale-105">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current" viewBox="0 0 24 24">
              <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand to-violet-600 bg-clip-text text-transparent">
            Tippy
          </span>
        </Link>

        {/* 404 glyph */}
        <h1 className="mt-8 select-none bg-gradient-to-br from-brand to-violet-400 bg-clip-text text-[6rem] font-black leading-none tracking-tighter text-transparent">
          404
        </h1>

        {/* Message */}
        <h2 className="mt-2 text-xl font-bold text-slate-800">Page not found</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          <span className="font-medium text-slate-600">ไม่พบหน้านี้</span> — the page you’re looking for
          doesn’t exist or the tipping link may be mistyped.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/10 outline-none transition-all duration-200 hover:shadow-brand/25 hover:from-brand-dark hover:to-violet-700 active:scale-[0.98]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
            Back home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/60 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm outline-none transition-all duration-200 hover:bg-white hover:border-slate-300 active:scale-[0.98]"
          >
            Go to dashboard
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-3.5 w-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Footer hint */}
      <p className="relative z-10 mt-6 text-xs text-slate-400">
        Lost? Double-check the streamer’s tipping link and try again.
      </p>
    </div>
  );
}

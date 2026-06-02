// "Login with Streamlabs" button. A plain anchor (not a fetch) because it kicks
// off a full top-level OAuth redirect to /api/streamlabs/login.
export default function StreamlabsButton({
  label = "Continue with Streamlabs",
}: {
  label?: string;
}) {
  return (
    <a
      href="/api/streamlabs/login"
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#80F5D2]">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
          <path fill="#26282B" d="M12 2 4 6v6c0 4.5 3.3 8.6 8 10 4.7-1.4 8-5.5 8-10V6l-8-4Zm0 4.2 4 2v3.8c0 2.6-1.7 5-4 5.8-2.3-.8-4-3.2-4-5.8V8.2l4-2Z" />
        </svg>
      </span>
      {label}
    </a>
  );
}

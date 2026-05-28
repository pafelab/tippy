import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold text-brand">Tippy</h1>
      <p className="mt-4 max-w-md text-lg text-gray-600">
        Accept PromptPay donations and show alerts on your stream. Money goes directly to your
        bank account — Tippy never holds your funds.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/register"
          className="rounded-lg bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-gray-300 px-6 py-3 font-medium hover:bg-white"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}

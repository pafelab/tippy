import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CopyLink } from "./copy-link";

export const dynamic = "force-dynamic";

function getInitials(name: string): string {
  const cleanName = name.trim();
  if (!cleanName) return "A";
  const parts = cleanName.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700 border-violet-200",
  "bg-indigo-100 text-indigo-700 border-indigo-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
  "bg-rose-100 text-rose-700 border-rose-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-sky-100 text-sky-700 border-sky-200",
];

function getAvatarColor(name: string): string {
  const sum = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const profile = await prisma.streamerProfile.findUnique({ where: { userId } });

  const [paidAgg, paidCount, recent] = await Promise.all([
    prisma.donation.aggregate({
      where: { userId, status: "paid" },
      _sum: { amount: true },
    }),
    prisma.donation.count({ where: { userId, status: "paid" } }),
    prisma.donation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  const total = paidAgg._sum.amount ?? 0;
  const currency = profile?.currency ?? "THB";
  const setupDone = Boolean(profile?.promptPayId);
  const streamlabsConnected = Boolean(profile?.streamlabsConnectedAt);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Overview</h1>
          <p className="text-slate-500 text-sm">
            Welcome back, <span className="font-semibold text-slate-700">{profile?.displayName}</span>.
          </p>
        </div>
      </div>

      {/* Setup Checklist Warning Card */}
      {(!setupDone || !streamlabsConnected) && (
        <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-tr from-amber-50/50 to-amber-50/20 p-5 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-amber-900 text-sm sm:text-base">Complete your creator setup</h3>
              <p className="text-xs sm:text-sm text-amber-800/80 leading-relaxed max-w-2xl">
                To start displaying alerts on stream and verifying incoming tips, complete the following items:
              </p>
              <ul className="grid gap-2 text-xs sm:text-sm text-amber-800 font-medium pt-1">
                {!setupDone && (
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-200/50 text-[10px]">✕</span>
                    Add your PromptPay details for direct bank transfers
                  </li>
                )}
                {!streamlabsConnected && (
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-200/50 text-[10px]">✕</span>
                    Connect Streamlabs to enable on-stream alerts
                  </li>
                )}
              </ul>
              <Link
                href="/dashboard/settings"
                className="mt-3 inline-flex items-center gap-1 rounded-xl bg-amber-600/90 hover:bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
              >
                Go to Settings
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-3 w-3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Total Received */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Received</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-brand">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18-3a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6m18 0V4.5A2.25 2.25 0 0018.75 2.25h-13.5A2.25 2.25 0 003 4.5V6" />
              </svg>
            </div>
          </div>
          <div className="mt-3.5">
            <h3 className="text-2xl font-extrabold text-slate-800">
              {total.toLocaleString()} <span className="text-sm font-semibold text-slate-400">{currency}</span>
            </h3>
            <p className="mt-1 text-xs text-slate-400">100% direct bank payout</p>
          </div>
        </div>

        {/* Card 2: Donations Count */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tips Received</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.75 3.75 0 0 1 21 12Z" />
              </svg>
            </div>
          </div>
          <div className="mt-3.5">
            <h3 className="text-2xl font-extrabold text-slate-800">{paidCount}</h3>
            <p className="mt-1 text-xs text-slate-400">Successful verification transactions</p>
          </div>
        </div>

        {/* Card 3: Donation Page URL */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tipping URL</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            {profile?.slug ? (
              <CopyLink slug={profile.slug} />
            ) : (
              <p className="text-xs text-slate-400">Create a page name in Settings first.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-800">Recent Activity</h2>
        
        {recent.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-7 w-7">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-700">No donations yet</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-[280px] mx-auto leading-relaxed">
              Once users tip you on your donation page, they will show up in this feed.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3.5">Donor</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Message</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recent.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Donor info with avatar */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold uppercase select-none ${getAvatarColor(d.donorName)}`}>
                            {getInitials(d.donorName)}
                          </div>
                          <span className="font-semibold text-slate-700">{d.donorName}</span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-slate-800">{d.amount}</span>{" "}
                        <span className="text-xs font-semibold text-slate-400">{currency}</span>
                      </td>

                      {/* Message */}
                      <td className="px-5 py-3.5 max-w-xs md:max-w-sm truncate text-slate-500">
                        {d.message || <span className="text-slate-300 italic text-xs">No message</span>}
                      </td>

                      {/* Status Badges */}
                      <td className="px-5 py-3.5">
                        {d.status === "paid" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Paid
                          </span>
                        ) : d.status === "failed" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Failed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-500 shadow-sm animate-pulse">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Datetime formatted */}
                      <td className="px-5 py-3.5 text-right text-xs font-semibold text-slate-400">
                        {new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        }).format(d.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

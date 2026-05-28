import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Overview</h1>
        <p className="text-gray-600">Welcome back, {profile?.displayName}.</p>
      </div>

      {(!setupDone || !streamlabsConnected) && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-medium">Finish setting up your page:</p>
          <ul className="mt-1 list-inside list-disc">
            {!setupDone && <li>Add your PromptPay number in Settings</li>}
            {!streamlabsConnected && <li>Connect Streamlabs to show alerts on stream</li>}
          </ul>
          <Link href="/dashboard/settings" className="mt-2 inline-block font-medium underline">
            Go to Settings →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-gray-500">Total received</p>
          <p className="text-2xl font-bold">
            {total.toLocaleString()} {currency}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-gray-500">Donations</p>
          <p className="text-2xl font-bold">{paidCount}</p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Recent activity</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-500">No donations yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Donor</th>
                  <th className="px-4 py-2 font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Message</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((d) => (
                  <tr key={d.id} className="border-t">
                    <td className="px-4 py-2">{d.donorName}</td>
                    <td className="px-4 py-2">
                      {d.amount} {currency}
                    </td>
                    <td className="max-w-xs truncate px-4 py-2 text-gray-600">{d.message}</td>
                    <td className="px-4 py-2">
                      <span
                        className={
                          d.status === "paid"
                            ? "rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700"
                            : d.status === "failed"
                              ? "rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700"
                              : "rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                        }
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-500">
                      {d.createdAt.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: { streamlabs?: string };
}) {
  const session = await auth();
  const profile = await prisma.streamerProfile.findUnique({
    where: { userId: session!.user.id },
  });

  if (!profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-red-700">
        <p className="font-bold text-sm">Profile not found.</p>
      </div>
    );
  }

  const streamlabsStatus = searchParams.streamlabs;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Configure your profile, payment verification, and stream integration</p>
      </div>

      {streamlabsStatus === "connected" && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm font-semibold text-emerald-800">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-emerald-600 shrink-0">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
          </svg>
          <span>Streamlabs connected successfully.</span>
        </div>
      )}
      {streamlabsStatus === "error" && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50/50 p-4 text-sm font-semibold text-rose-800">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-rose-600 shrink-0">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          <span>Streamlabs connection failed. Please try again.</span>
        </div>
      )}
      {streamlabsStatus === "unconfigured" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/50 p-4 text-sm font-semibold text-amber-800">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-amber-600 shrink-0 mt-0.5">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.525-1.515 2.525H3.72c-1.34 0-2.188-1.358-1.515-2.525L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          <div className="space-y-1">
            <p>Streamlabs API keys are not configured on the server.</p>
            <p className="text-xs font-medium text-amber-700/80">Please check your STREAMLABS_* environment variables in your server configuration.</p>
          </div>
        </div>
      )}

      <SettingsForm
        initial={{
          displayName: profile.displayName,
          slug: profile.slug,
          minAmount: profile.minAmount,
          promptPayId: profile.promptPayId ?? "",
          promptPayName: profile.promptPayName ?? "",
          slipOkBranchId: profile.slipOkBranchId ?? "",
          hasSlipOkApiKey: Boolean(profile.slipOkApiKey),
          avatarUrl: profile.avatarUrl ?? "",
          coverUrl: profile.coverUrl ?? "",
          bgUrl: profile.bgUrl ?? "",
          bgColor: profile.bgColor ?? "#FAF7F2",
        }}
        streamlabsConnected={Boolean(profile.streamlabsConnectedAt)}
      />
    </div>
  );
}

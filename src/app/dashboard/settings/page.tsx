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

  if (!profile) return <p>Profile not found.</p>;

  const streamlabsStatus = searchParams.streamlabs;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {streamlabsStatus === "connected" && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          Streamlabs connected successfully.
        </p>
      )}
      {streamlabsStatus === "error" && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Streamlabs connection failed. Please try again.
        </p>
      )}
      {streamlabsStatus === "unconfigured" && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          Streamlabs API keys are not configured on the server (see STREAMLABS_* env vars).
        </p>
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
        }}
        streamlabsConnected={Boolean(profile.streamlabsConnectedAt)}
      />
    </div>
  );
}

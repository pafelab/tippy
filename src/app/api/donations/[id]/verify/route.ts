import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decrypt, encrypt } from "@/lib/crypto";
import { verifySlip } from "@/lib/slipok";
import { sendDonation, type StreamlabsTokens } from "@/lib/streamlabs";

const DEV_MOCK = process.env.DEV_MOCK === "true";

function normalize(s: string | null | undefined): string {
  return (s ?? "").toLowerCase().replace(/[^a-z0-9ก-๙]/gi, "");
}

// Best-effort: confirm the slip's receiver is actually this streamer.
// Bank slips mask the account, so we accept either a name match or a
// last-4-digits account match. If we have nothing to compare against, we
// fall through to true (amount + one-time transRef are still enforced).
function receiverMatches(
  promptPayId: string | null,
  promptPayName: string | null,
  receiverName?: string,
  receiverAccount?: string,
): boolean {
  const wantName = normalize(promptPayName);
  const gotName = normalize(receiverName);

  // 1. Try name match
  const nameOk = Boolean(wantName && gotName && (gotName.includes(wantName) || wantName.includes(gotName)));
  if (nameOk) return true;

  // 2. Try account/promptPayId match (last 4 digits)
  const idDigits = (promptPayId ?? "").replace(/\D/g, "");
  const last4 = idDigits.slice(-4);
  const acctDigits = (receiverAccount ?? "").replace(/\D/g, "");
  const acctOk = Boolean(last4.length === 4 && acctDigits.includes(last4));
  if (acctOk) return true;

  // 3. Check if names are comparable (i.e. share character scripts)
  if (wantName && gotName) {
    const hasThai = (s: string) => /[\u0e00-\u0e7f]/.test(s);
    const hasLatin = (s: string) => /[a-z]/i.test(s);

    const isComparable =
      (hasThai(wantName) && hasThai(gotName)) ||
      (hasLatin(wantName) && hasLatin(gotName));

    if (isComparable) {
      return false; // Names are in the same script but do not match
    }
  }

  // 4. Fall through to true if we don't have enough comparable info to reject
  return true;
}

async function triggerStreamlabs(
  profile: {
    id: string;
    streamlabsAccessToken: string | null;
    streamlabsRefreshToken: string | null;
  },
  donation: { id: string; donorName: string; amount: number; message: string; currency?: string },
  currency: string,
): Promise<{ sent: boolean; warning?: string }> {
  if (!profile.streamlabsAccessToken || !profile.streamlabsRefreshToken) {
    return { sent: false, warning: "Streamlabs not connected — alert skipped" };
  }

  let tokens: StreamlabsTokens;
  try {
    tokens = {
      accessToken: decrypt(profile.streamlabsAccessToken),
      refreshToken: decrypt(profile.streamlabsRefreshToken),
    };
  } catch {
    return { sent: false, warning: "Could not read Streamlabs tokens" };
  }

  const result = await sendDonation({
    tokens,
    donorName: donation.donorName,
    amount: donation.amount,
    currency,
    message: donation.message,
    identifier: `tippy-${donation.id}`,
  });

  if (result.newTokens) {
    await prisma.streamerProfile.update({
      where: { id: profile.id },
      data: {
        streamlabsAccessToken: encrypt(result.newTokens.accessToken),
        streamlabsRefreshToken: encrypt(result.newTokens.refreshToken),
      },
    });
  }

  return result.ok ? { sent: true } : { sent: false, warning: result.error };
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const donation = await prisma.donation.findUnique({
    where: { id: params.id },
    include: { user: { include: { profile: true } } },
  });

  if (!donation || !donation.user.profile) {
    return NextResponse.json({ error: "Donation not found" }, { status: 404 });
  }
  if (donation.status === "paid") {
    return NextResponse.json({ status: "paid", alreadyConfirmed: true });
  }

  const profile = donation.user.profile;
  const currency = profile.currency;

  let transRef: string;

  if (DEV_MOCK) {
    // Skip SlipOK entirely; synthesize a unique reference.
    transRef = `MOCK-${donation.id}`;
  } else {
    const form = await req.formData().catch(() => null);
    const slip = form?.get("slip");
    if (!(slip instanceof Blob)) {
      return NextResponse.json({ error: "Slip image is required" }, { status: 400 });
    }
    if (!profile.slipOkBranchId || !profile.slipOkApiKey) {
      return NextResponse.json({ error: "Streamer has not configured SlipOK" }, { status: 400 });
    }

    const result = await verifySlip({
      branchId: profile.slipOkBranchId,
      apiKey: decrypt(profile.slipOkApiKey),
      image: slip,
    });

    if (!result.ok || !result.transRef) {
      return NextResponse.json(
        { error: result.errorMessage ?? "Could not verify slip" },
        { status: 422 },
      );
    }
    if (typeof result.amount !== "number") {
      return NextResponse.json(
        { error: "Could not read the transfer amount from the slip" },
        { status: 422 },
      );
    }
    if (Math.abs(result.amount - donation.amount) > 0.005) {
      return NextResponse.json(
        { error: `Slip amount (${result.amount}) does not match donation (${donation.amount})` },
        { status: 422 },
      );
    }
    if (!receiverMatches(profile.promptPayId, profile.promptPayName, result.receiverName, result.receiverAccount)) {
      return NextResponse.json({ error: "Slip was not paid to this streamer" }, { status: 422 });
    }
    transRef = result.transRef;
  }

  // Mark paid atomically: the `status: "pending"` guard ensures only one
  // concurrent request wins (so the alert fires once), while the unique
  // slipTransRef enforces one-slip-one-donation across donations.
  try {
    const { count } = await prisma.donation.updateMany({
      where: { id: donation.id, status: "pending" },
      data: { status: "paid", paidAt: new Date(), slipTransRef: transRef },
    });
    if (count === 0) {
      // Another request already confirmed this donation.
      return NextResponse.json({ status: "paid", alreadyConfirmed: true });
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "This slip has already been used" }, { status: 409 });
    }
    throw err;
  }

  const alert = await triggerStreamlabs(
    profile,
    { id: donation.id, donorName: donation.donorName, amount: donation.amount, message: donation.message },
    currency,
  );

  return NextResponse.json({ status: "paid", alertSent: alert.sent, warning: alert.warning });
}

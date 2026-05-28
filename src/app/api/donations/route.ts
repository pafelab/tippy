import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { promptPayQrDataUrl } from "@/lib/promptpay";

const schema = z.object({
  slug: z.string().min(1),
  donorName: z.string().trim().min(1).max(50),
  amount: z.number().int().positive().max(1_000_000),
  message: z.string().max(255).optional().default(""),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { slug, donorName, amount, message } = parsed.data;

  const profile = await prisma.streamerProfile.findUnique({ where: { slug } });
  if (!profile) {
    return NextResponse.json({ error: "Streamer not found" }, { status: 404 });
  }
  if (!profile.promptPayId) {
    return NextResponse.json({ error: "This streamer has not set up PromptPay yet" }, { status: 400 });
  }
  if (amount < profile.minAmount) {
    return NextResponse.json(
      { error: `Minimum donation is ${profile.minAmount} ${profile.currency}` },
      { status: 400 },
    );
  }

  const donation = await prisma.donation.create({
    data: {
      userId: profile.userId,
      donorName,
      amount,
      message,
      status: "pending",
    },
  });

  let qrDataUrl: string;
  try {
    qrDataUrl = await promptPayQrDataUrl(profile.promptPayId, amount);
  } catch (err) {
    return NextResponse.json({ error: `Failed to generate QR: ${String(err)}` }, { status: 500 });
  }

  return NextResponse.json({
    donationId: donation.id,
    amount,
    currency: profile.currency,
    qrDataUrl,
  });
}

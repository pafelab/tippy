import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/crypto";

const schema = z.object({
  displayName: z.string().trim().min(2).max(50),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
  minAmount: z.number().int().min(1).max(100000),
  promptPayId: z.string().trim().max(20).optional().default(""),
  promptPayName: z.string().trim().max(100).optional().default(""),
  slipOkBranchId: z.string().trim().max(50).optional().default(""),
  // Only update the API key when a non-empty value is supplied (avoid clobbering).
  slipOkApiKey: z.string().trim().optional().default(""),
  avatarUrl: z.string().trim().max(1000).optional().default(""),
  coverUrl: z.string().trim().max(1000).optional().default(""),
  bgUrl: z.string().trim().max(1000).optional().default(""),
  bgColor: z.string().trim().max(50).optional().default("#FAF7F2"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  // Slug must remain unique across other users.
  const slugOwner = await prisma.streamerProfile.findUnique({ where: { slug: data.slug } });
  if (slugOwner && slugOwner.userId !== session.user.id) {
    return NextResponse.json({ error: "That page name is already taken" }, { status: 409 });
  }

  await prisma.streamerProfile.update({
    where: { userId: session.user.id },
    data: {
      displayName: data.displayName,
      slug: data.slug,
      minAmount: data.minAmount,
      promptPayId: data.promptPayId || null,
      promptPayName: data.promptPayName || null,
      slipOkBranchId: data.slipOkBranchId || null,
      ...(data.slipOkApiKey ? { slipOkApiKey: encrypt(data.slipOkApiKey) } : {}),
      avatarUrl: data.avatarUrl || null,
      coverUrl: data.coverUrl || null,
      bgUrl: data.bgUrl || null,
      bgColor: data.bgColor || null,
    },
  });

  return NextResponse.json({ ok: true });
}

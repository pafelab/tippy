import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(2).max(50),
  slug: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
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

  const { email, password, displayName, slug } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const [emailTaken, slugTaken] = await Promise.all([
    prisma.user.findUnique({ where: { email: normalizedEmail } }),
    prisma.streamerProfile.findUnique({ where: { slug } }),
  ]);
  if (emailTaken) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }
  if (slugTaken) {
    return NextResponse.json({ error: "That page name is already taken" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      profile: {
        create: {
          slug,
          displayName,
        },
      },
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}

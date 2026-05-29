import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DonatePageClient } from "./donate-page-client";

export const dynamic = "force-dynamic";

export default async function DonatePage({ params }: { params: { slug: string } }) {
  const profile = await prisma.streamerProfile.findUnique({
    where: { slug: params.slug },
    select: {
      slug: true,
      displayName: true,
      minAmount: true,
      currency: true,
      promptPayId: true,
      userId: true,
      avatarUrl: true,
      coverUrl: true,
      bgUrl: true,
      bgColor: true,
    },
  });

  if (!profile) notFound();

  // Fetch actual paid donations
  const donations = await prisma.donation.findMany({
    where: { userId: profile.userId, status: "paid" },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: {
      donorName: true,
      amount: true,
      message: true,
      createdAt: true,
    },
  });

  // Calculate stats dynamically
  const statsAggregate = await prisma.donation.aggregate({
    where: { userId: profile.userId, status: "paid" },
    _sum: { amount: true },
    _count: { id: true },
    _avg: { amount: true },
  });

  const stats = {
    raised: statsAggregate._sum.amount ?? 0,
    supporters: statsAggregate._count.id ?? 0,
    avgTip: statsAggregate._avg.amount ? Math.round(statsAggregate._avg.amount) : 0,
  };

  const devMock = process.env.DEV_MOCK === "true";

  return (
    <DonatePageClient
      profile={profile}
      donations={donations}
      stats={stats}
      devMock={devMock}
    />
  );
}

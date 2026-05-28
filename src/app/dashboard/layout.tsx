import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const profile = await prisma.streamerProfile.findUnique({
    where: { userId: session.user.id },
    select: { slug: true },
  });

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="font-bold text-brand">
              Tippy
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/dashboard" className="text-gray-700 hover:text-brand">
                Overview
              </Link>
              <Link href="/dashboard/settings" className="text-gray-700 hover:text-brand">
                Settings
              </Link>
              {profile?.slug && (
                <Link
                  href={`/${profile.slug}`}
                  target="_blank"
                  className="text-gray-700 hover:text-brand"
                >
                  My page ↗
                </Link>
              )}
            </nav>
          </div>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}

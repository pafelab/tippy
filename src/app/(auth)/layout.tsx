import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Auth pages (login / register) are only for signed-out visitors.
// If a session already exists, skip straight to the dashboard.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

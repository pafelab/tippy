import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CompleteSignIn from "./complete-sign-in";

// Reached only at the end of "Login with Streamlabs". Reads the httpOnly
// sl_login_token cookie set by the OAuth callback and hands it to the client
// component, which exchanges it for a NextAuth session.
export default function StreamlabsCompletePage() {
  const token = cookies().get("sl_login_token")?.value;
  if (!token) {
    redirect("/login?error=streamlabs");
  }

  return <CompleteSignIn token={token} />;
}

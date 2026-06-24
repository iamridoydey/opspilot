import { auth } from "@/auth";
import { LandingPage } from "@/components/marketing/landing-page";

export default async function HomePage() {
  const session = await auth();
  console.log(session)

  return <LandingPage isAuthenticated={Boolean(session?.user)} />;
}

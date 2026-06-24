import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name ?? "GitHub User",
        email: session.user.email ?? "",
        image: session.user.image ?? null,
      }}
    />
  );
}

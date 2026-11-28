import { redirect } from "next/navigation";
import { AdminMobileShell } from "@/components/admin/AdminMobileShell";
import { getSession } from "@/lib/auth";

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login?next=/admin");
  }

  if (session.role !== "ADMIN") {
    redirect("/");
  }

  return <AdminMobileShell>{children}</AdminMobileShell>;
}

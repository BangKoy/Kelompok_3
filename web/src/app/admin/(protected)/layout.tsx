import { AdminMobileShell } from "@/components/admin/AdminMobileShell";
import { requireAdminPage } from "@/lib/admin-session";

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdminPage();
  return <AdminMobileShell adminName={session.nama ?? "Pengelola Toko"}>{children}</AdminMobileShell>;
}

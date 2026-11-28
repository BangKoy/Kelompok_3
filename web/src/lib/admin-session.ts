import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const getAdminPageSession = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  if (session.role !== "ADMIN") return { ...session, nama: null };
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { nama: true, role: true },
  });
  return user ? { ...session, ...user } : null;
});

export async function requireAdminPage(path = "/admin") {
  const session = await getAdminPageSession();
  if (!session) redirect(`/admin/login?${new URLSearchParams({ next: path })}`);
  if (session.role !== "ADMIN") redirect("/");
  return session;
}

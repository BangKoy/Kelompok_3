import { CustomerProvider } from "@/components/customer/CustomerContext";
import { MobileShell } from "@/components/customer/MobileShell";
import { getSession } from "@/lib/auth";
import { getCartTotalQtyForUser } from "@/lib/cart";
import { toUserDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { UserDTO } from "@/types/api";

export default async function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  let initialUser: UserDTO | null = null;
  let initialCartQty = 0;

  if (session) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (dbUser) {
      initialUser = toUserDTO(dbUser);
      if (dbUser.role === "CUSTOMER") {
        initialCartQty = await getCartTotalQtyForUser(dbUser.id);
      }
    }
  }

  return (
    <CustomerProvider
      key={initialUser?.id ?? "guest"}
      initialUser={initialUser}
      initialCartQty={initialCartQty}
    >
      <MobileShell>{children}</MobileShell>
    </CustomerProvider>
  );
}

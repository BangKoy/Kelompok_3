import { redirect } from "next/navigation";
import { CartClient } from "@/components/customer/CartClient";
import { getSession } from "@/lib/auth";
import { getCartSummaryForUser } from "@/lib/cart";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/keranjang");
  }
  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const initialCart = await getCartSummaryForUser(session.userId);
  return <CartClient initialCart={initialCart} />;
}

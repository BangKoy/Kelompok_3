import { redirect } from "next/navigation";
import { AuthFormClient } from "@/components/customer/AuthFormClient";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CustomerRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; info?: string }>;
}) {
  const session = await getSession();
  if (session) {
    if (session.role === "ADMIN") {
      redirect("/admin");
    }
    redirect("/");
  }

  const params = await searchParams;
  return (
    <AuthFormClient
      mode="register"
      nextPath={params.next}
      infoCode={params.info}
    />
  );
}

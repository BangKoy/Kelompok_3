import { redirect } from "next/navigation";
import { ShieldCheck, Snowflake } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminPageSession } from "@/lib/admin-session";

function safeDestination(next: string | string[] | undefined) {
  if (typeof next !== "string" || !/^\/admin(?:[/?#]|$)/.test(next) || /[\\\u0000-\u001f]/.test(next)) return "/admin";
  const url = new URL(next, "https://admin.invalid");
  if (url.pathname === "/admin" || (url.pathname.startsWith("/admin/") && !/^\/admin\/login\/?$/.test(url.pathname))) {
    return url.pathname + url.search + url.hash;
  }
  return "/admin";
}

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const session = await getAdminPageSession();
  if (session?.role === "ADMIN") redirect("/admin");
  if (session?.role === "CUSTOMER") redirect("/");
  const destination = safeDestination((await searchParams).next);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col justify-center gap-4 border-x border-slate-200 bg-slate-50 p-5 shadow-sm">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="bg-slate-dark p-6 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-frost-cyan px-2.5 py-1 text-[10px] font-bold tracking-wider"><Snowflake className="size-3.5" /> ADM</span>
          <h1 className="font-heading mt-3 text-xl font-bold">Login Admin Toko</h1>
          <p className="mt-1 text-xs text-slate-300">Back-Office FrostBite &amp; Snack</p>
        </header>
        <AdminLoginForm destination={destination} />
      </section>
      <p className="flex justify-center gap-2 text-center text-xs text-slate-600"><ShieldCheck className="size-4 shrink-0 text-frost-cyan" /> Akses khusus pengelola toko</p>
    </main>
  );
}

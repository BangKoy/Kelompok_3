import { AdminHeader } from "./AdminHeader";
import { AdminBottomNav } from "./AdminBottomNav";
import { AdminToast } from "./AdminToast";

export function AdminMobileShell({ children, adminName }: { children: React.ReactNode; adminName: string }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col border-x border-slate-200 bg-slate-50 shadow-sm">
      <AdminHeader adminName={adminName} />
      <main className="flex-1 px-4 py-4">{children}</main>
      <AdminToast />
      <AdminBottomNav />
    </div>
  );
}

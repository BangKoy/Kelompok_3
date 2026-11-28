export default function AdminLoginPage() {
  return (
    <div className="min-h-dvh w-full bg-[#F1F5F9]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col justify-center border-x border-slate-200 bg-[#F8FAFC] p-4 shadow-sm">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#0F172A] px-5 py-5 text-white">
            <span className="inline-flex rounded-full bg-[#0284C7] px-2.5 py-0.5 text-[10px] font-bold tracking-wider">
              ADM
            </span>
            <h1 className="font-heading mt-2 text-xl font-bold">
              Login Admin Toko
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Back-Office FrostBite &amp; Snack
            </p>
          </div>

          <div className="space-y-3 p-5 text-xs text-slate-600">
            <p>
              Halaman starter untuk login Admin terpisah (Track 3). Hubungkan
              form email &amp; password ke <code>POST /api/auth/login</code>{" "}
              dengan validasi <code>role === &quot;ADMIN&quot;</code> sesuai{" "}
              <code>prd/PRD-CMS-ADMIN.md</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

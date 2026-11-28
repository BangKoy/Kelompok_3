export const adminPrimary = "bg-frost-cyan text-white hover:bg-sky-800 active:bg-sky-900 focus-visible:outline-sky-700";
export const adminLink = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-frost-cyan px-3 text-sm font-semibold text-white hover:bg-sky-800";
export const adminCard = "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm";

export function fieldIssue(details: Record<string, unknown>, name: string) {
  const issue = details[name];
  return typeof issue === "string" ? issue : Array.isArray(issue) && typeof issue[0] === "string" ? issue[0] : "";
}

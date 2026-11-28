import { ok } from "@/lib/api-response";

export async function GET() {
  return ok(
    {
      status: "ok",
      app: "FrostBite & Snack",
      timestamp: new Date().toISOString(),
    },
    "API aktif"
  );
}

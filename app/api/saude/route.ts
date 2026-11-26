import { consultarSaude } from "@/lib/db/saude";

export async function GET() {
  const ok = await consultarSaude().catch(() => false);
  return Response.json({ ok }, {
    status: ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}

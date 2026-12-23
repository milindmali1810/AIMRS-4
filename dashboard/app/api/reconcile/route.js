import { requireApiSession } from "@/lib/auth";
import { hmacHex, safeEqual } from "@/lib/session";
import { persistConfirmedTicket } from "@/lib/tickets";

export const runtime = "nodejs";
// Replays an UNPERSISTED_TICKET log record (signed by the proxy) into Neon. Never calls Airtel.
export async function POST(req) {
  const { session, error } = await requireApiSession(req);
  if (error) return error;
  const { record, sig } = await req.json().catch(() => ({}));
  if (typeof record !== "string" || typeof sig !== "string" ||
      !safeEqual(await hmacHex(process.env.TOOL_PROXY_SECRET, record), sig))
    return Response.json({ error: "INVALID_SIGNATURE" }, { status: 400 });
  const r = JSON.parse(record);
  const res = await persistConfirmedTicket({ request: r.request, response: r.response, latencyMs: r.latencyMs, isTest: r.isTest === true, actor: `reconcile:${session.sub}` });
  return Response.json(res);
}

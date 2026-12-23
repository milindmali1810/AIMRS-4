import { safeEqual } from "@/lib/session";
import { persistWithRetry } from "@/lib/tickets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MESA_URL = () => `${process.env.MESA_BASE_URL}/telecom/tickets`;

// Bolna custom function `raise_ticket` -> this proxy -> official Airtel POST /telecom/tickets.
// The request body is forwarded unchanged and the Airtel response is returned unchanged.
export async function POST(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!process.env.TOOL_PROXY_SECRET || !safeEqual(token, process.env.TOOL_PROXY_SECRET))
    return Response.json({ error: "UNAUTHORIZED", message: "Sorry, I can't reach our ticket system right now." }, { status: 401 });

  const raw = await req.text();
  let body;
  try { body = JSON.parse(raw || "{}"); }
  catch { body = Object.fromEntries(new URLSearchParams(raw)); }
  if (typeof body !== "object" || body === null || Array.isArray(body)) body = {};
  const forward = {};
  for (const k of ["mobile", "issue", "priority", "summary"]) if (body[k] !== undefined) forward[k] = body[k];

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${process.env.MESA_KEY}` };
  const soft = req.headers.get("x-mesa-soft-errors");
  if (soft) headers["X-Mesa-Soft-Errors"] = soft;

  const t0 = Date.now();
  let upstream;
  try {
    upstream = await fetch(MESA_URL(), { method: "POST", headers, body: JSON.stringify(forward), signal: AbortSignal.timeout(20000) });
  } catch (e) {
    console.error("MESA_TICKET_UNREACHABLE", String(e?.message || e));
    return Response.json({ error: "UPSTREAM_UNAVAILABLE", message: "Sorry, I could not create the ticket because our system is not responding." }, { status: 502 });
  }
  const latencyMs = Date.now() - t0;
  const text = await upstream.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}

  const ok = upstream.status === 200 && json && json.created === true;
  const p = ok ? await persistWithRetry({ request: forward, response: json, latencyMs, isTest: req.headers.get("x-test-run") === "1" }) : { persisted: false, reason: "not_confirmed" };
  console.log("RAISE_TICKET", JSON.stringify({ status: upstream.status, created: json?.created === true, ticket_id: json?.ticket_id ?? null, latencyMs, persisted: p.persisted, reason: p.reason ?? null }));

  return new Response(text, { status: upstream.status, headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" } });
}

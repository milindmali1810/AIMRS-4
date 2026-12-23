import { cookies } from "next/headers";
import { verifyPassword } from "@/lib/auth";
import { COOKIE, createSession } from "@/lib/session";
import { audit } from "@/lib/db";

export const runtime = "nodejs";
export async function POST(req) {
  const { username, password } = await req.json().catch(() => ({}));
  const ok = verifyPassword(String(username || ""), String(password || ""));
  await audit(ok ? "login_success" : "login_failed", String(username || "").slice(0, 50) || "unknown", null, {});
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }
  (await cookies()).set(COOKIE, await createSession(username), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 3600,
  });
  return Response.json({ ok: true });
}

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { COOKIE, readSession } from "./session";

export function verifyPassword(username, password) {
  const u = process.env.SUPPORT_HEAD_USERNAME, h = process.env.SUPPORT_HEAD_PASSWORD_HASH;
  if (!u || !h || typeof password !== "string" || password.length > 200) return false;
  const [algo, saltB64, hashB64] = h.split("$");
  if (algo !== "scrypt") return false;
  const expected = Buffer.from(hashB64, "base64");
  const got = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N: 16384, r: 8, p: 1 });
  const userOk = Buffer.from(String(username)).length === Buffer.from(u).length &&
    timingSafeEqual(Buffer.from(String(username)), Buffer.from(u));
  return timingSafeEqual(got, expected) && userOk;
}

export async function getSession() {
  return readSession((await cookies()).get(COOKIE)?.value);
}
export async function requirePageSession() {
  const s = await getSession();
  if (!s) redirect("/login");
  return s;
}
// For state-changing API routes: valid session + same-origin request (CSRF guard).
export async function requireApiSession(req) {
  const s = await getSession();
  if (!s) return { error: Response.json({ error: "UNAUTHORIZED" }, { status: 401 }) };
  const origin = req.headers.get("origin");
  const host = (await headers()).get("host");
  if (req.method !== "GET" && origin && new URL(origin).host !== host)
    return { error: Response.json({ error: "BAD_ORIGIN" }, { status: 403 }) };
  return { session: s };
}

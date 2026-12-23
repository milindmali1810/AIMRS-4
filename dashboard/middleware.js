import { NextResponse } from "next/server";
import { COOKIE, createSession, readSession } from "@/lib/session";

// Open access: no login screen. A visitor without a session is given a support_head session
// automatically, so the dashboard and its actions work straight away. Machine endpoints keep
// their own shared secrets; write APIs still check the session cookie and same-origin.
const MACHINE = [/^\/api\/health$/, /^\/api\/tools\/raise_ticket$/, /^\/api\/webhooks\/bolna$/];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (MACHINE.some((r) => r.test(pathname))) return NextResponse.next();
  if (pathname === "/login") return NextResponse.redirect(new URL("/", req.url));
  if (await readSession(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  const token = await createSession(process.env.SUPPORT_HEAD_USERNAME || "supporthead");
  const headers = new Headers(req.headers);
  headers.set("cookie", `${req.headers.get("cookie") ? req.headers.get("cookie") + "; " : ""}${COOKIE}=${token}`);
  const res = NextResponse.next({ request: { headers } });
  res.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 3600 });
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };

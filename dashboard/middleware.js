import { NextResponse } from "next/server";
import { COOKIE, readSession } from "@/lib/session";

// Every page and API is private except login, health, and the two machine endpoints
// (which authenticate with their own shared secrets).
const PUBLIC = [/^\/login$/, /^\/api\/auth\/login$/, /^\/api\/health$/, /^\/api\/tools\/raise_ticket$/, /^\/api\/webhooks\/bolna$/];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((r) => r.test(pathname))) return NextResponse.next();
  const s = await readSession(req.cookies.get(COOKIE)?.value);
  if (s) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };

import { cookies } from "next/headers";
import { COOKIE } from "@/lib/session";
export async function POST(req) {
  (await cookies()).delete(COOKIE);
  return Response.redirect(new URL("/login", req.url), 303);
}

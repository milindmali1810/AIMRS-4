// HMAC-signed session cookie. Uses Web Crypto so it runs in middleware (edge) and node routes.
export const COOKIE = "aimrs_session";
export const ROLE = "support_head";
const enc = new TextEncoder();

function b64u(bytes) {
  let s = typeof bytes === "string" ? btoa(bytes) : btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64u(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  return atob(s + "===".slice((s.length + 3) % 4));
}
async function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET missing");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
export async function hmacHex(secret, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function createSession(username, hours = 8) {
  const payload = b64u(JSON.stringify({ sub: username, role: ROLE, exp: Date.now() + hours * 3600e3 }));
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return `${payload}.${b64u(sig)}`;
}
export async function readSession(token) {
  try {
    if (!token || !token.includes(".")) return null;
    const [payload, sig] = token.split(".");
    const sigBytes = Uint8Array.from(unb64u(sig), (c) => c.charCodeAt(0));
    const ok = await crypto.subtle.verify("HMAC", await key(), sigBytes, enc.encode(payload));
    if (!ok) return null;
    const s = JSON.parse(unb64u(payload));
    if (s.role !== ROLE || !s.sub || Date.now() > s.exp) return null;
    return s;
  } catch {
    return null;
  }
}
// Constant-time string compare (for shared secrets)
export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

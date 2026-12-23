import { test } from "node:test";
import assert from "node:assert/strict";
process.env.SESSION_SECRET = "unit-test-secret-0123456789-abcdefghijklmnop";
const f = await import("../lib/format.js");
const s = await import("../lib/session.js");

test("maskMobile hides middle digits", () => {
  assert.equal(f.maskMobile("9100000204"), "91••••••04");
  assert.equal(f.maskMobile("123"), "—");
});
test("slaHours parses the API sla text only", () => {
  assert.equal(f.slaHours("within 24 hours"), 24);
  assert.equal(f.slaHours("within 4 hours"), 4);
  assert.equal(f.slaHours("soon"), null);
});
test("slaDue = created + sla hours", () => {
  assert.equal(f.slaDue("2026-12-23T07:00:00Z", "within 48 hours").toISOString(), "2026-12-25T07:00:00.000Z");
  assert.equal(f.slaDue(null, "within 4 hours"), null);
});
test("normId matches spoken ticket IDs", () => {
  assert.ok(f.normId("I have raised ticket A T 4 2 2 2 4.").includes(f.normId("AT-42224")));
  assert.ok(f.normId("A. T. 4. 6. 2. 5. 8.").includes(f.normId("AT-46258")));
});
test("session: sign, verify, tamper, expiry, role", async () => {
  const tok = await s.createSession("supporthead");
  assert.equal((await s.readSession(tok)).role, "support_head");
  const [p, sig] = tok.split(".");
  assert.equal(await s.readSession(`${p}x.${sig}`), null);
  assert.equal(await s.readSession(`${p}.${sig.slice(0, -2)}AA`), null);
  assert.equal(await s.readSession(await s.createSession("supporthead", -1)), null);
  assert.equal(await s.readSession(""), null);
});
test("safeEqual", () => {
  assert.equal(s.safeEqual("abc", "abc"), true);
  assert.equal(s.safeEqual("abc", "abd"), false);
  assert.equal(s.safeEqual("abc", "abcd"), false);
  assert.equal(s.safeEqual(undefined, "a"), false);
});

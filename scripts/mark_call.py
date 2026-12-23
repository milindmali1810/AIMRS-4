"""Record a live-call verdict in tests/official-test-cases.md, tests/test-results.md and the deck proof slide.
Usage: python scripts/mark_call.py <n> <PASS|FAIL|BLOCKED> <call_id> "<evidence>" "<deck status text>" """
import re, sys
n, res, cid, ev, deck = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
O = f"O{int(n):02d}"
p = "tests/official-test-cases.md"; s = open(p, encoding="utf-8").read().splitlines()
s = [re.sub(r"\| \*\*[^|]*\*\* \|$", f"| **{res}** (call {cid[:8]}) |", l) if l.startswith(f"| {O} |") else l for l in s]
open(p, "w", encoding="utf-8").write("\n".join(s) + "\n")
open("tests/test-results.md", "a", encoding="utf-8").write(f"\n## Live call: official scenario {n}, call {cid}: **{res}**\n{ev}\n")
color = {"PASS": "#7FD1A8", "FAIL": "#F08A5D", "BLOCKED": "#F08A5D"}[res]
d = "deck/project/slides/proof.html"; t = open(d, encoding="utf-8").read()
t = re.sub(rf'(<td style="color:#F7F6F2;">{n}</td><td style="color:#F7F6F2;">[^<]*</td>)<td style="[^"]*">[^<]*</td>', rf'\1<td style="color:{color};">{deck}</td>', t)
open(d, "w", encoding="utf-8").write(t); print("marked", O, res)

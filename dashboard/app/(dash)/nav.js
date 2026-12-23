"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const L = [["/", "▦", "Dashboard"], ["/tickets", "▤", "Tickets"], ["/calls", "☏", "Call history"], ["/settings", "⚙", "Settings"]];
export default function Nav() {
  const p = usePathname();
  return <nav className="nav">{L.map(([h, i, t]) => {
    const on = h === "/" ? p === "/" : p.startsWith(h);
    return <Link key={h} href={h} className={on ? "on" : ""}><span className="ic">{i}</span>{t}</Link>; })}</nav>;
}

import Link from "next/link";
import { requirePageSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function DashLayout({ children }) {
  const s = await requirePageSession();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="dot">a</span>Support Desk</div>
        <nav className="nav">
          <Link href="/">Overview</Link><Link href="/tickets">All tickets</Link>
          <Link href="/calls">Call history</Link><Link href="/settings">Settings &amp; access</Link>
        </nav>
        <div className="who">Signed in: <b>{s.sub}</b><br />Role: support_head
          <form action="/api/auth/logout" method="post" style={{ marginTop: 8 }}><button className="ghost">Sign out</button></form>
        </div>
      </aside>
      <main>{children}</main>
    </div>);
}

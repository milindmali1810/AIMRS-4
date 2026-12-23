import { requirePageSession } from "@/lib/auth";
import Nav from "./nav";
export const dynamic = "force-dynamic";
export default async function DashLayout({ children }) {
  await requirePageSession();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="dot">☎</span><div>Support Desk<small>Airtel Internet Support</small></div></div>
        <Nav />
        <div className="who">Head of Customer Support<br /><span>Live data · Neon</span></div>
      </aside>
      <main>{children}</main>
    </div>);
}

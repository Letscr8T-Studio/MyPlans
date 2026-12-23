"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Dialog } from "./ui";
import { CONTACT_EMAIL } from "@/lib/constants";
import { hasPlan, socialsOn } from "@/lib/plan";
import { useStore, type SaveState } from "@/lib/store";
import { canSignIn, supabase } from "@/lib/supabase";
import { useChoice } from "@/lib/sync";
import { Footer } from "./Footer";
import { SetupSheet } from "./SetupSheet";

const TABS: [string, string, string][] = [
  ["/today", "Today", "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0"],
  ["/year", "My year", "M4 7h9M4 12h14M10 17h10"],
  ["/week", "Week", "M5 13l4 4L19 7"],
  ["/posts", "Socials","M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
  ["/vision", "Vision", "M12 4l2.4 5 5.6.7-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.7z"],
];
/** Pages that don't fit in the menu bar. On phones the footer is far down, so these sit behind More. */
const MORE: [string, string, string][] = [
  ["/guide", "How it works", "The simple method behind MyPlans"],
  ["/review", "Three-month review", "Look back, then choose your next three"],
  ["/settings", "Settings", "Reminders, backup, colours and your account"],
  ["/privacy", "Privacy", "What we keep and why"],
  [`mailto:${CONTACT_EMAIL}?subject=MyPlans`, "Contact", `Questions, ideas or a problem? ${CONTACT_EMAIL}`],
];
const SAVED: Record<SaveState, string> = { device: "Saved on this device only", saving: "Saving", saved: "Saved to your account", waiting: "Will save when you're online", signedout: "Sign in again to save", failed: "Not saving, storage is full", choose: "Choose which plan to keep" };

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter(), [more, setMore] = useState(false);
  const { ready, save, empty } = { ready: useStore((s) => s.ready), save: useStore((s) => s.save), empty: useStore((s) => !hasPlan(s.docs)) };
  // People can plan without an account. It's saved on this phone until they add their email.
  const out = useStore((s) => s.owner === "local");
  const soc = useStore((s) => socialsOn(s.docs)), tabs = soc ? TABS : TABS.filter(([href]) => href !== "/posts");
  useEffect(() => { if (ready && empty && path !== "/settings") router.replace("/start"); }, [ready, empty, path, router]);
  useEffect(() => { scrollTo(0, 0); }, [path]);
  // Only the owner sees the dashboard link. Asked once, the first time More opens.
  const [admin, setAdmin] = useState(false), [asked, setAsked] = useState(false);
  useEffect(() => { if (!more || asked || out) return; setAsked(true); void supabase()?.rpc("is_admin").then(({ data }) => setAdmin(data === true)); }, [more, asked, out]);
  return (
    <>
      <header id="top"><div className="band flat"><div className="in bar">
        <nav aria-label="Pages">{tabs.map(([href, text, d]) => (
          <Link key={href} href={href} aria-current={path === href || (href === "/year" && path === "/project") ? "page" : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>{text}
          </Link>))}
          <button type="button" aria-haspopup="dialog" aria-current={MORE.some(([href]) => href === path) ? "page" : undefined} onClick={() => setMore(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M10.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M17 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0" /></svg>More
          </button>
        </nav>
        <Link id="stat" href={canSignIn && (save === "device" || save === "signedout") ? "/signin" : "/settings"} onClick={(e) => { if (save === "choose") { e.preventDefault(); useChoice.setState({ open: true }); } }}>{save === "device" && canSignIn ? "Only on this phone. Save my plan" : SAVED[save]}</Link>
      </div></div></header>
      {more && <Dialog title="More" onClose={() => setMore(false)}><div>{[...(admin ? [["/admin", "Owner dashboard", "Sign-ups, who keeps coming back, and if reminders are working"] as [string, string, string]] : []), ...MORE].map(([href, text, about]) => <div className="li" key={href}><Link className="g" href={href} onClick={() => setMore(false)}><b>{text}</b><br /><span className="tag">{about}</span></Link></div>)}</div><button type="button" className="b q" onClick={() => setMore(false)}>Close</button></Dialog>}
      <main id="app">{ready && (!empty || path === "/settings") ? <>{children}<SetupSheet /></> : <div className="open">Opening your plan</div>}</main>
      <Footer />
    </>
  );
}

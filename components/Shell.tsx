"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/constants";
import { hasPlan, socialsOn } from "@/lib/plan";
import { useStore, type SaveState } from "@/lib/store";
import { canSignIn, supabase } from "@/lib/supabase";
import { useChoice } from "@/lib/sync";
import { Footer } from "./Footer";
import { SetupSheet } from "./SetupSheet";
import { Icon, type IconName } from "./ui";

/** The four things people use every day, then More. Same on phones and computers. */
const TABS: [string, string, IconName][] = [["/today", "Today", "sun"], ["/year", "Goals", "goal"], ["/habits", "Habits", "habit"], ["/journal", "Journal", "journal"]];
type Item = [href: string, text: string, icon: IconName];
const SAVED: Record<SaveState, string> = { device: "Saved on this device only", saving: "Saving", saved: "Saved", waiting: "Will save when you're online", signedout: "Sign in again to save", failed: "Not saving, storage is full", choose: "Choose which plan to keep" };

/** A short list that pops up from the More button: icon and name, one under the other. */
function MoreMenu({ onClose }: { onClose: () => void }) {
  const soc = useStore((s) => socialsOn(s.docs)), out = useStore((s) => s.owner === "local"), [admin, setAdmin] = useState(false);
  // Only the owner sees the dashboard link.
  useEffect(() => { if (!out) void supabase()?.rpc("is_admin").then(({ data }) => setAdmin(data === true)); }, [out]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  const items: Item[] = [
    ["/week", "This week", "week"], ["/vision", "My 2027", "star"], ...(soc ? [["/posts", "Social media posts", "posts"] as Item] : []), ["/review", "Three-month review", "review"],
    ["/guide", "How it works", "guide"], ["/settings", "Settings", "settings"], [`mailto:${CONTACT_EMAIL}?subject=MyPlans`, "Contact us", "contact"], ["/privacy", "Privacy", "privacy"],
    ...(admin ? [["/admin", "Owner dashboard", "admin"] as Item] : []),
  ];
  return (
    <>
      <div className="pop-bg" onClick={onClose} aria-hidden="true" />
      <div className="pop" id="more-menu" role="menu" aria-label="More">
        {items.map(([href, text, icon], i) => (
          <Link key={href} href={href} role="menuitem" onClick={onClose} style={{ animationDelay: `${i * 18}ms` }} autoFocus={i === 0}>
            <span className="ci" data-tone={(["rose", "amber", "blue", "green", "violet"] as const)[i % 5]}><Icon name={icon} /></span>{text}
          </Link>))}
      </div>
    </>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter(), [more, setMore] = useState(false);
  const { ready, save, empty } = { ready: useStore((s) => s.ready), save: useStore((s) => s.save), empty: useStore((s) => !hasPlan(s.docs)) };
  useEffect(() => { if (ready && empty && path !== "/settings") router.replace("/start"); }, [ready, empty, path, router]);
  useEffect(() => { scrollTo(0, 0); setMore(false); }, [path]);
  const inMore = !TABS.some(([href]) => href === path) && path !== "/project";
  const ok = save === "saved" || save === "saving";
  return (
    <>
      <header id="top"><div className="band flat"><div className="in bar">
        <Link href="/today" className="brand" aria-label="MyPlans, today"><img src="/icon-192.png?v=2" alt="" width={30} height={30} /><span>MyPlans</span></Link>
        <nav aria-label="Pages">{TABS.map(([href, text, icon]) => (
          <Link key={href} href={href} aria-current={path === href || (href === "/year" && path === "/project") ? "page" : undefined}><Icon name={icon} /><span>{text}</span></Link>))}
          <button type="button" aria-expanded={more} aria-controls="more-menu" aria-current={inMore || undefined} onClick={() => setMore(!more)}><Icon name="more" /><span>More</span></button>
          {more && <MoreMenu onClose={() => setMore(false)} />}
        </nav>
        <Link id="stat" data-ok={ok || undefined} href={canSignIn && (save === "device" || save === "signedout") ? "/signin" : "/settings"} onClick={(e) => { if (save === "choose") { e.preventDefault(); useChoice.setState({ open: true }); } }}>{save === "device" && canSignIn ? "Not saved yet · Save my plan" : SAVED[save]}</Link>
      </div></div></header>
      <main id="app">{ready && (!empty || path === "/settings") ? <>{children}<SetupSheet /></> : <div className="open">Opening your plan</div>}</main>
      <Footer />
    </>
  );
}

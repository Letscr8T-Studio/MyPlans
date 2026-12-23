"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import { AdminData, ago, type Admin, type Numbers, type Person } from "./data";

const NAV: [string, string, string][] = [
  ["/admin", "Overview", "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z"],
  ["/admin/analytics", "Analytics", "M4 20V10M10 20V4M16 20v-7M22 20H2"],
  ["/admin/users", "Users", "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8"],
  ["/admin/reminders", "Reminders", "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"],
  ["/admin/system", "System", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1"],
];
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const Mark = () => <svg className="adm-mark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" /><path d="M7 12.4l3.3 3.3L17.2 8.8" /></svg>;

type Gate = "loading" | "nodb" | "out" | { no: string };

/** The owner's dashboard: checks who is signed in, loads the numbers once, and holds the menu. */
export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname(), [gate, setGate] = useState<Gate>("loading"), [data, setData] = useState<Omit<Admin, "reload" | "busy"> | null>(null), [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const db = supabase(); if (!db) return setGate("nodb");
    const { data: { session } } = await db.auth.getSession();
    if (!session) return setGate("out");
    setBusy(true);
    const [{ data: s }, { data: people }] = await Promise.all([db.rpc("stats"), db.rpc("admin_people")]);
    setBusy(false);
    if (!s) return setGate({ no: session.user.email ?? "" });
    setData({ s: s as Numbers, people: (people ?? []) as Person[], me: session.user.email ?? "", loadedAt: Date.now() });
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { scrollTo(0, 0); }, [path]);

  if (!data) {
    if (gate === "loading") return <div className="adm-load"><Mark /><span>Loading the dashboard</span></div>;
    return (
      <main className="adm-gate"><div className="adm-card">
        <div className="adm-brand"><Mark /><span>MyPlans</span><small>Owner</small></div>
        <h1>Owner dashboard</h1>
        {gate === "nodb" ? <p>Accounts aren&apos;t set up on this site yet.</p>
          : gate === "out" ? <p>Sign in with the owner&apos;s email to see how MyPlans is doing. We&apos;ll email you a code. No password.</p>
          : <><p>You&apos;re signed in as <b className="break">{gate.no}</b>, which isn&apos;t an owner account.</p><p className="adm-sub">If this is your email: in Supabase, open SQL Editor and run <code>supabase/schema.sql</code> again. It makes {CONTACT_EMAIL} the owner once that email has signed in.</p></>}
        <div className="adm-row">{gate === "out" ? <Link className="adm-btn" href="/signin?next=/admin">Sign in</Link> : typeof gate === "object" ? <Link className="adm-btn" href="/settings">Sign out in Settings</Link> : null}<Link className="adm-link" href="/today">Open the planner</Link></div>
      </div></main>
    );
  }
  const current = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <AdminData.Provider value={{ ...data, reload: () => void load(), busy }}>
      <div className="adm">
        <aside className="adm-side">
          <div className="adm-brand"><Mark /><span>MyPlans</span><small>Owner</small></div>
          <nav aria-label="Dashboard">{NAV.map(([href, label, d]) => <Link key={href} href={href} aria-current={current(href) ? "page" : undefined}><Icon d={d} /><span>{label}</span></Link>)}</nav>
          <div className="adm-side-foot">
            <span className="adm-me break">{data.me}</span>
            <Link href="/today">Open the planner</Link>
          </div>
        </aside>
        <div className="adm-main">
          <header className="adm-top">
            <div className="adm-brand adm-only-phone"><Mark /><span>MyPlans</span><small>Owner</small></div>
            <span className="adm-fresh">{busy ? "Updating…" : `Updated ${ago(new Date(data.loadedAt).toISOString())}`}</span>
            <button type="button" className="adm-btn ghost" disabled={busy} onClick={() => void load()}>Refresh</button>
          </header>
          <main className="adm-page">{children}</main>
        </div>
      </div>
    </AdminData.Provider>
  );
}

/** Page title with an optional line under it and buttons on the right. */
export function PageHead({ title, text, aside }: { title: string; text?: ReactNode; aside?: ReactNode }) {
  return <div className="adm-head"><div><h1>{title}</h1>{text && <p>{text}</p>}</div>{aside}</div>;
}

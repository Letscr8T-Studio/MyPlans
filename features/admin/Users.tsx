"use client";
import { useEffect, useMemo, useState } from "react";
import { Dialog } from "@/components/ui";
import { say } from "@/lib/store";
import { PageHead } from "./AdminShell";
import { Chip } from "./Charts";
import { STATUS, displayName, hourName, lastOpened, shortDate, statusOf, useAdmin, type Person, type Status } from "./data";

type Sort = "new" | "seen" | "checks" | "name";
const SORTS: [Sort, string][] = [["new", "Newest first"], ["seen", "Last opened"], ["checks", "Most check-ins"], ["name", "Name A to Z"]];
const by: Record<Sort, (a: Person, b: Person) => number> = {
  new: (a, b) => (a.joined < b.joined ? 1 : -1),
  seen: (a, b) => ((a.last_seen ?? "") < (b.last_seen ?? "") ? 1 : -1),
  checks: (a, b) => b.check_ins - a.check_ins,
  name: (a, b) => displayName(a).localeCompare(displayName(b)),
};
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Never");

function Detail({ p, onClose }: { p: Person; onClose: () => void }) {
  const st = statusOf(p);
  const facts: [string, string][] = [
    ["Joined", when(p.joined)], ["Last opened", lastOpened(p)], ["Last signed in", when(p.last_sign_in)], ["Days opened", String(p.days_opened)],
    ["Check-ins", `${p.check_ins} (${p.checks_week} this week)`], ["Projects", String(p.projects)], ["Habits", String(p.habits)], ["Posts planned", String(p.posts)],
    ["Daily reminder", p.reminder_hour == null ? "Off" : `On, ${hourName(p.reminder_hour)}`],
  ];
  const copy = async () => { try { await navigator.clipboard.writeText(p.email); say("Email copied"); } catch { say("Your browser didn't allow copying"); } };
  return (
    <Dialog title={displayName(p)} onClose={onClose}>
      <div className="adm-detail">
        <p className="break adm-sub">{p.email}</p>
        <Chip kind={st}>{STATUS[st]}</Chip>
        <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="adm-sub">You see counts only. What they wrote stays private.</p>
        <div className="adm-row"><a className="adm-btn" href={`mailto:${p.email}?subject=MyPlans`}>Email {p.name || "them"}</a><button type="button" className="adm-btn ghost" onClick={copy}>Copy email</button></div>
      </div>
    </Dialog>
  );
}

export function Users() {
  const { people } = useAdmin(), [q, setQ] = useState(""), [f, setF] = useState<Status | "all">("all"), [sort, setSort] = useState<Sort>("new"), [open, setOpen] = useState<Person | null>(null);
  // Opened from the Overview list: show that person straight away.
  useEffect(() => { const id = new URLSearchParams(location.search).get("open"); if (id) setOpen(people.find((p) => p.id === id) ?? null); }, [people]);
  const count = (s: Status) => people.filter((p) => statusOf(p) === s).length;
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return people.filter((p) => (f === "all" || statusOf(p) === f) && (!t || p.email.toLowerCase().includes(t) || (p.name ?? "").toLowerCase().includes(t))).sort(by[sort]);
  }, [people, q, f, sort]);
  const copy = async () => { try { await navigator.clipboard.writeText(list.map((p) => p.email).join(", ")); say(`${list.length} emails copied. Paste them into BCC.`); } catch { say("Your browser didn't allow copying"); } };
  const csv = () => {
    const rows = [["Name", "Email", "Status", "Joined", "Last opened", "Days opened", "Check-ins", "Check-ins this week", "Projects", "Habits", "Posts", "Reminder"],
      ...list.map((p) => [p.name ?? "", p.email, STATUS[statusOf(p)], p.joined.slice(0, 10), p.last_seen ?? "", p.days_opened, p.check_ins, p.checks_week, p.projects, p.habits, p.posts, p.reminder_hour == null ? "Off" : hourName(p.reminder_hour)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `myplans-users-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  const close = () => { setOpen(null); if (location.search) history.replaceState(null, "", "/admin/users"); };
  return (
    <>
      <PageHead title="Users" text={`${people.length} ${people.length === 1 ? "person" : "people"}. Names are the first names they gave when setting up.`}
        aside={<div className="adm-row"><button type="button" className="adm-btn ghost" disabled={!list.length} onClick={copy}>Copy emails</button><button type="button" className="adm-btn" disabled={!list.length} onClick={csv}>Download CSV</button></div>} />
      <section className="adm-card">
        <div className="adm-tools">
          <label htmlFor="adm-q" className="vh">Search by name or email</label>
          <input id="adm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" />
          <label htmlFor="adm-sort" className="vh">Sort</label>
          <select id="adm-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
        <div className="adm-seg wrap" role="group" aria-label="Show">
          {(["all", "ok", "mid", "bad", "new"] as const).map((k) => <button type="button" key={k} aria-pressed={f === k} onClick={() => setF(k)}>{k === "all" ? "Everyone" : STATUS[k]} <small>{k === "all" ? people.length : count(k)}</small></button>)}
        </div>
        <table className="adm-table">
          <thead><tr><th scope="col">Person</th><th scope="col">Status</th><th scope="col">Joined</th><th scope="col">Last opened</th><th scope="col" className="num">Days opened</th><th scope="col" className="num">Check-ins</th><th scope="col" className="num">Projects</th><th scope="col" className="num">Habits</th><th scope="col">Reminder</th></tr></thead>
          <tbody>{list.map((p) => { const st = statusOf(p); return (
            <tr key={p.id} tabIndex={0} onClick={() => setOpen(p)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(p); } }}>
              <td><span className="adm-person"><span className="adm-avatar" aria-hidden="true">{displayName(p)[0]?.toUpperCase()}</span><span className="adm-who"><b>{displayName(p)}</b><small title={p.email}>{p.email}</small></span></span></td>
              <td data-l="Status"><Chip kind={st}>{STATUS[st]}</Chip></td>
              <td data-l="Joined">{shortDate(new Date(p.joined).getTime())}</td>
              <td data-l="Last opened">{lastOpened(p)}</td>
              <td data-l="Days opened" className="num">{p.days_opened}</td>
              <td data-l="Check-ins" className="num">{p.check_ins}{p.checks_week > 0 && <small className="adm-wk">{p.checks_week} this week</small>}</td>
              <td data-l="Projects" className="num">{p.projects}</td>
              <td data-l="Habits" className="num">{p.habits}</td>
              <td data-l="Reminder">{p.reminder_hour == null ? <span className="adm-sub">Off</span> : hourName(p.reminder_hour)}</td>
            </tr>); })}</tbody>
        </table>
        {!list.length && <p className="adm-empty">{people.length ? "Nobody matches. Try another search or filter." : "Nobody has signed up yet."}</p>}
      </section>
      {open && <Detail p={open} onClose={close} />}
    </>
  );
}

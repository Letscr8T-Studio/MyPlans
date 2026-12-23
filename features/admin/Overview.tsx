"use client";
import Link from "next/link";
import { at } from "@/lib/dates";
import { PageHead } from "./AdminShell";
import { Chip, Columns, Tile } from "./Charts";
import { GMAIL_DAY, FREE_DB, STATUS, ago, displayName, lastOpened, pc, shortDate, statusOf, useAdmin } from "./data";

/** The things that can quietly break, each with a plain green or red answer. */
export function Health() {
  const { s } = useAdmin(), ran = s.job ? (Date.now() - new Date(s.job.ran_at).getTime()) / 36e5 : null;
  const rows: [boolean, string, string][] = [
    ran == null ? [false, "Reminders have not run yet", "Run reminders-ready.sql in Supabase. It also keeps the free database awake."]
      : [ran < 2, `Reminders ran ${ago(s.job!.ran_at)}`, ran < 2 ? "Runs every hour and keeps the free database awake." : "It should run every hour. Check System for what to do."],
    [s.db_bytes < FREE_DB * 0.8, `Database ${(s.db_bytes / 1048576).toFixed(1)} MB of 500 MB`, "The free plan's limit."],
    [s.sign_ins_day < GMAIL_DAY * 0.8, `${s.sign_ins_day} sign-in emails today`, `Gmail sends about ${GMAIL_DAY} a day.`],
  ];
  return (
    <div className="adm-health">{rows.map(([ok, h, t]) => (
      <div key={h} className="adm-health-row"><Chip kind={ok ? "ok" : "bad"}>{ok ? "OK" : "Check"}</Chip><div><b>{h}</b><span>{t}</span></div></div>))}
    </div>
  );
}

export function Overview() {
  const { s, people } = useAdmin(), days = s.days, last14 = days.slice(-14);
  const back = s.could_return ? pc(s.returned, s.could_return) : null;
  const hour = new Date().getHours(), hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <>
      <PageHead title={`${hello}`} text={<>{s.people} {s.people === 1 ? "person has" : "people have"} signed up. {s.today} opened MyPlans today and {s.checked_today} checked in.</>} />
      <section className="adm-tiles">
        <Tile label="Total users" value={s.people} note={`+${s.joined_week} this week`} trend={last14.map((d) => d.joined)} />
        <Tile label="Opened today" value={s.today} note={`${s.week} this week`} trend={last14.map((d) => d.n)} />
        <Tile label="Checked in today" value={s.checked_today} note={`${s.checked_week} this week`} trend={last14.map((d) => d.checked)} />
        <Tile label="Keep coming back" value={back == null ? "–" : `${back}%`} note={back == null ? "Shows after a week" : `${s.returned} of ${s.could_return} who joined 7+ days ago`} />
        <Tile label="Made a plan" value={s.set_up} note={`${pc(s.set_up, s.people)}% of users`} />
        <Tile label="Active this month" value={s.month} note={`${pc(s.month, s.people)}% of users`} />
        <Tile label="Habits ticked" value={s.habit_ticks_week} note="Last 7 days" />
        <Tile label="Reminders on" value={s.uses.reminders} note={`${s.phones} ${s.phones === 1 ? "phone" : "phones"}`} />
      </section>

      <section className="adm-grid">
        <div className="adm-card adm-span2">
          <div className="adm-card-h"><h2>People opening MyPlans</h2><Link className="adm-link" href="/admin/analytics">More analytics</Link></div>
          <Columns name="People who opened MyPlans" data={days.map((d) => ({ key: d.day, label: shortDate(at(d.day)), value: d.n }))} height={170} />
        </div>
        <div className="adm-card">
          <div className="adm-card-h"><h2>Health</h2><Link className="adm-link" href="/admin/system">System</Link></div>
          <Health />
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-h"><h2>Newest people</h2><Link className="adm-link" href="/admin/users">See all {people.length}</Link></div>
        <div className="adm-list">{people.slice(0, 6).map((p) => { const st = statusOf(p); return (
          <Link className="adm-list-row" key={p.id} href={`/admin/users?open=${p.id}`}>
            <span className="adm-avatar" aria-hidden="true">{displayName(p)[0]?.toUpperCase()}</span>
            <span className="adm-who"><b>{displayName(p)}</b><small className="break">{p.email}</small></span>
            <span className="adm-when"><Chip kind={st}>{STATUS[st]}</Chip><small>Joined {shortDate(new Date(p.joined).getTime())} · Opened {lastOpened(p).toLowerCase()}</small></span>
          </Link>); })}
          {!people.length && <p className="adm-sub">Nobody has signed up yet.</p>}
        </div>
      </section>
    </>
  );
}

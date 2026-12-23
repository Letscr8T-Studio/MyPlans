"use client";
import { PageHead } from "./AdminShell";
import { Bars, Chip, Tile } from "./Charts";
import { ago, hourName, pc, useAdmin } from "./data";

export function Reminders() {
  const { s } = useAdmin(), ran = s.job ? (Date.now() - new Date(s.job.ran_at).getTime()) / 36e5 : null, ok = ran != null && ran < 2;
  const hours = Object.entries(s.hours).map(([h, n]) => [Number(h), n] as const).sort((a, b) => a[0] - b[0]);
  return (
    <>
      <PageHead title="Reminders" text="The daily nudge. It only goes to people who haven't checked in yet that day." />
      <section className="adm-tiles">
        <Tile label="People with reminders" value={s.uses.reminders} note={`${pc(s.uses.reminders, s.people)}% of users`} />
        <Tile label="Phones" value={s.phones} note="Some people have more than one" />
        <Tile label="Sent today" value={s.sent_today} note="Everyone else had already checked in" />
        <Tile label="Hourly job" value={<Chip kind={ok ? "ok" : "bad"}>{ok ? "Working" : ran == null ? "Not run yet" : "Stopped"}</Chip>} note={s.job ? `Last ran ${ago(s.job.ran_at)}, ${s.job.due} due` : "Run reminders-ready.sql in Supabase"} tone={ok ? undefined : "warn"} />
      </section>
      <section className="adm-grid two">
        <div className="adm-card">
          <div className="adm-card-h"><h2>Times people chose</h2></div>
          {hours.length ? <Bars rows={hours.map(([h, n]) => ({ label: hourName(h), value: n, note: n === 1 ? "phone" : "phones" }))} /> : <p className="adm-sub">Nobody has turned reminders on yet.</p>}
        </div>
        <div className="adm-card adm-prose">
          <h2>How it works</h2>
          <ul>
            <li>Every hour, Supabase asks the site who is due. Each person gets one reminder at the time they chose, in their own time zone.</li>
            <li>If they&apos;ve already checked in that day, they get nothing.</li>
            <li>On iPhone, people must add MyPlans to their home screen first. Apple doesn&apos;t allow reminders from a Safari tab.</li>
            <li>Reminders need an account, so people who haven&apos;t saved their plan can&apos;t turn them on yet. The app tells them this.</li>
            <li>If the job shows &ldquo;Stopped&rdquo;, open System for what to check.</li>
          </ul>
        </div>
      </section>
    </>
  );
}

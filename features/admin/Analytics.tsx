"use client";
import { useState } from "react";
import { FEEL } from "@/lib/constants";
import { at } from "@/lib/dates";
import { PageHead } from "./AdminShell";
import { Bars, Columns, Tile } from "./Charts";
import { pc, shortDate, useAdmin } from "./data";

const METRICS = [["n", "Opened", "People who opened MyPlans"], ["checked", "Checked in", "People who checked in"], ["joined", "Signed up", "New sign-ups"]] as const;
type Metric = (typeof METRICS)[number][0];

export function Analytics() {
  const { s } = useAdmin(), [m, setM] = useState<Metric>("n"), [, label, name] = METRICS.find(([k]) => k === m)!;
  const total = s.days.reduce((a, d) => a + d[m], 0), feels = s.feels_week.reduce((a, b) => a + b, 0);
  const back = s.could_return ? pc(s.returned, s.could_return) : null;
  const funnel = [["Signed up", s.people], ["Made a plan", s.set_up], ["Checked in at least once", s.checked_ever], ["Checked in on 7+ days", s.regulars], ["Opened this week", s.week]] as const;
  // The step that loses the most people is the one to work on first.
  const drops = funnel.slice(1).map(([l, n], i) => [l, funnel[i][1] - n] as const), worst = drops.reduce((a, b) => (b[1] > a[1] ? b : a), drops[0]);
  return (
    <>
      <PageHead title="Analytics" text="How people use MyPlans over the last 30 days." />
      <section className="adm-card">
        <div className="adm-card-h"><h2>{name}</h2>
          <div className="adm-seg" role="group" aria-label="Show">{METRICS.map(([k, l]) => <button type="button" key={k} aria-pressed={k === m} onClick={() => setM(k)}>{l}</button>)}</div></div>
        <p className="adm-big">{total.toLocaleString("en-GB")} <small>{label.toLowerCase()} in 30 days{m !== "joined" ? " (people each day, added up)" : ""}</small></p>
        <Columns name={name} data={s.days.map((d) => ({ key: d.day, label: shortDate(at(d.day)), value: d[m] }))} height={240} />
      </section>

      <section className="adm-tiles three">
        <Tile label="Keep coming back" value={back == null ? "–" : `${back}%`} note={back == null ? "Shows once people have been here a week" : `${s.returned} of ${s.could_return} who joined 7+ days ago opened it this week`} />
        <Tile label="Check-ins, all time" value={s.check_ins} note={`${s.checked_week} people this week`} />
        <Tile label="Regulars" value={s.regulars} note="Checked in on 7 or more days" />
      </section>

      <section className="adm-grid two">
        <div className="adm-card">
          <div className="adm-card-h"><h2>From sign-up to habit</h2></div>
          <p className="adm-sub">Each step as a share of everyone who signed up.</p>
          <Bars of={Math.max(1, s.people)} rows={funnel.map(([l, n]) => ({ label: l, value: n, note: `${pc(n, s.people)}%` }))} />
          {s.people > 0 && worst && worst[1] > 0 && <p className="adm-callout">Biggest drop: <b>{worst[1]}</b> {worst[1] === 1 ? "person" : "people"} stop before &ldquo;{worst[0].toLowerCase()}&rdquo;. That&apos;s the step to make easier.</p>}
        </div>
        <div className="adm-card">
          <div className="adm-card-h"><h2>What people use</h2></div>
          <p className="adm-sub">People who have used each part at least once.</p>
          <Bars of={Math.max(1, s.people)} rows={[["Daily habits", s.uses.habits], ["Gratitude", s.uses.gratitude], ["Weekly check-in", s.uses.weekly], ["My 2027 (look back or letter)", s.uses.vision], ["Three-month review", s.uses.review], ["Social post planner", s.uses.socials], ["Reminders on", s.uses.reminders]]
            .sort((a, b) => (b[1] as number) - (a[1] as number)).map(([l, n]) => ({ label: l as string, value: n as number, note: `${pc(n as number, s.people)}%` }))} />
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-h"><h2>How people felt this week</h2></div>
        {feels ? <><p className="adm-sub">From {feels} check-ins in the last 7 days. One total for everyone, never per person.</p>
          <Bars of={Math.max(...s.feels_week, 1)} rows={FEEL.map((f, i) => ({ label: f.name, value: s.feels_week[i], note: `${pc(s.feels_week[i], feels)}%` }))} />
          {(s.feels_week[3] + s.feels_week[4]) / feels >= 0.4 && <p className="adm-callout">Many people are tired or having a hard week. A kind word to everyone could help.</p>}</>
          : <p className="adm-sub">No check-ins this week yet.</p>}
      </section>
    </>
  );
}

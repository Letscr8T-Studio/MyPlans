"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Seg } from "@/components/ui";
import { CONTACT_EMAIL, FEEL } from "@/lib/constants";
import { at, show } from "@/lib/dates";
import { say } from "@/lib/store";
import { supabase } from "@/lib/supabase";

interface Day { day: string; n: number; joined: number; checked: number }
interface Uses { habits: number; gratitude: number; weekly: number; review: number; socials: number; word: number; reminders: number }
interface Numbers {
  people: number; joined_today: number; joined_week: number; today: number; week: number; month: number; could_return: number; returned: number;
  set_up: number; checked_ever: number; regulars: number; checked_today: number; checked_week: number; check_ins: number; habit_ticks_week: number;
  feels_week: number[]; uses: Uses; phones: number; hours: Record<string, number>; sent_today: number; job: { ran_at: string; due: number } | null;
  db_bytes: number; sign_ins_day: number; days: Day[];
}
interface Person { email: string; joined: string; last_seen: string | null; days_opened: number; check_ins: number; habits: number; projects: number; reminders: boolean }
type State = "loading" | "nodb" | "out" | { no: string } | { s: Numbers; people: Person[]; me: string };

const FREE_DB = 500 * 1024 * 1024, GMAIL_DAY = 500;
const pc = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
const ago = (iso: string) => { const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4); return m < 2 ? "just now" : m < 60 ? `${m} minutes ago` : m < 48 * 60 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
const hourName = (h: number) => (h === 0 ? "12 am" : h < 12 ? `${h} am` : h === 12 ? "12 noon" : `${h - 12} pm`);
const daysSince = (iso: string | null) => (iso ? Math.round((at(new Date().toISOString().slice(0, 10)) - at(iso)) / 864e5) : null);
/** Where each person is, so the owner knows who to encourage. */
const status = (p: Person) => {
  const d = daysSince(p.last_seen);
  if (!p.projects && !p.check_ins && !p.habits) return ["new", "Hasn't started"] as const;
  if (d != null && d < 7) return ["ok", "Active"] as const;
  if (d != null && d < 30) return ["mid", "Quiet"] as const;
  return ["bad", "Gone quiet"] as const;
};
type Filter = "all" | "ok" | "mid" | "bad" | "new";

function Health({ s }: { s: Numbers }) {
  const ran = s.job ? (Date.now() - new Date(s.job.ran_at).getTime()) / 36e5 : null;
  const rows: [boolean, string, string][] = [
    ran == null ? [false, "Daily reminders have not run yet", "Run reminders-ready.sql in Supabase, SQL Editor. It also keeps the free database awake."]
      : [ran < 2, `Daily reminders last ran ${ago(s.job!.ran_at)}`, ran < 2 ? `It runs every hour and keeps the free database awake. ${s.sent_today} sent today.` : "It should run every hour. In Supabase, open Integrations, Cron, and check the job's recent runs."],
    [s.db_bytes < FREE_DB * 0.8, `Database: ${(s.db_bytes / 1048576).toFixed(1)} MB of 500 MB`, "The free plan's limit. Plans are small, so this lasts a long time."],
    [s.sign_ins_day < GMAIL_DAY * 0.8, `${s.sign_ins_day} sign-ins in the last day`, `Each one sends a code from your Gmail, which allows about ${GMAIL_DAY} emails a day.`],
  ];
  return <div className="ad-health">{rows.map(([ok, h, t]) => <div key={h} data-ok={ok || undefined}><i aria-hidden="true" /><div><b>{h}</b><span>{t}</span></div><span className="vh">{ok ? "OK" : "Needs a look"}</span></div>)}</div>;
}

function Chart({ days }: { days: Day[] }) {
  const [k, setK] = useState<"n" | "checked" | "joined">("n"), top = Math.max(1, ...days.map((d) => d[k]));
  const name = { n: "opened MyPlans", checked: "checked in", joined: "signed up" }[k];
  return <div className="stack">
    <div className="row sp"><h2>Last 30 days</h2><Seg label="Show" options={[["n", "Opened"], ["checked", "Checked in"], ["joined", "Signed up"]] as const} value={k} onPick={setK} /></div>
    <div><div className="bars plain" role="img" aria-label={`People who ${name} each day, highest ${top}`}>{days.map((d) => <i key={d.day} className={d[k] ? undefined : "r0"} title={`${show(at(d.day))}: ${d[k]} ${name}`} style={d[k] ? { height: `${(d[k] / top) * 100}%` } : undefined} />)}</div>
      <div className="bl ends"><span>{show(at(days[0].day))}</span><span>Busiest day: {top}</span><span>Today</span></div></div>
  </div>;
}

function People({ people }: { people: Person[] }) {
  const [q, setQ] = useState(""), [f, setF] = useState<Filter>("all");
  const list = people.filter((p) => (f === "all" || status(p)[0] === f) && p.email.toLowerCase().includes(q.trim().toLowerCase()));
  const count = (x: Filter) => people.filter((p) => status(p)[0] === x).length;
  const copy = async () => { try { await navigator.clipboard.writeText(list.map((p) => p.email).join(", ")); say(`${list.length} emails copied. Paste them into BCC.`); } catch { say("Your browser didn't allow copying"); } };
  const csv = () => {
    const rows = [["Email", "Joined", "Last opened", "Days opened", "Check-ins", "Habits", "Projects", "Reminders", "Status"], ...list.map((p) => [p.email, p.joined.slice(0, 10), p.last_seen ?? "", p.days_opened, p.check_ins, p.habits, p.projects, p.reminders ? "On" : "Off", status(p)[1]])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `myplans-people-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  return <div className="stack">
    <h2>People ({people.length})</h2>
    <p className="soft">Newest first. You see emails and counts only, never what anyone wrote.</p>
    <Seg label="Show people" options={[["all", `All ${people.length}`], ["ok", `Active ${count("ok")}`], ["mid", `Quiet ${count("mid")}`], ["bad", `Gone quiet ${count("bad")}`], ["new", `Hasn't started ${count("new")}`]] as const} value={f} onPick={setF} />
    <div className="ad-tools"><label htmlFor="ad-q" className="vh">Search by email</label><input id="ad-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by email" /><button type="button" className="b q s" disabled={!list.length} onClick={copy}>Copy emails</button><button type="button" className="b q s" disabled={!list.length} onClick={csv}>Download</button></div>
    <div>{list.map((p) => { const [k, label] = status(p), d = daysSince(p.last_seen); return (
      <div className="ad-p" key={p.email}>
        <div className="row sp"><a className="g strong break" href={`mailto:${p.email}?subject=MyPlans`}>{p.email}</a><span className="ad-tag" data-k={k}>{label}</span></div>
        <p className="tag">Joined {show(new Date(p.joined).getTime())} · {d == null ? "Never opened" : d === 0 ? "Opened today" : d === 1 ? "Opened yesterday" : `Last opened ${d} days ago`}</p>
        <p className="tag">{p.days_opened} days opened · {p.check_ins} check-ins · {p.habits} habits · {p.projects} projects · Reminders {p.reminders ? "on" : "off"}</p>
      </div>); })}
      {!list.length && <p className="soft gap">Nobody here.</p>}</div>
  </div>;
}

export function Admin() {
  const [st, setSt] = useState<State>("loading");
  const load = useCallback(async () => {
    const db = supabase(); if (!db) return setSt("nodb");
    const { data: { session } } = await db.auth.getSession();
    if (!session) return setSt("out");
    const [{ data: s }, { data: people }] = await Promise.all([db.rpc("stats"), db.rpc("admin_people")]);
    setSt(s ? { s: s as Numbers, people: (people ?? []) as Person[], me: session.user.email ?? "" } : { no: session.user.email ?? "" });
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (st === "loading") return <div className="open">Counting</div>;
  if (st === "nodb") return <main className="sheet"><div className="card stack"><h1>Accounts aren&apos;t set up</h1><p>Add the Supabase keys to see the dashboard.</p></div></main>;
  if (st === "out" || "no" in st) return (
    <main className="sheet"><div className="card stack"><h1>Owner dashboard</h1>
      {st === "out" ? <p>Sign in with the owner&apos;s email to see how MyPlans is doing. You&apos;ll get a code by email, no password.</p>
        : <><p>You&apos;re signed in as <b className="break">{st.no}</b>, which isn&apos;t an owner account.</p><p className="soft sm">If this is your email: in Supabase, open SQL Editor and run <code>supabase/schema.sql</code> again. It makes {CONTACT_EMAIL} the owner once that email has signed in.</p></>}
      <div className="row">{st === "out" ? <Link className="b" href="/signin?next=/admin">Sign in</Link> : <Link className="b" href="/settings">Sign out in Settings</Link>}<Link className="l" href="/today">Open the planner</Link></div></div></main>);
  const { s, people, me } = st, back = s.could_return ? pc(s.returned, s.could_return) : null, feels = s.feels_week.reduce((a, b) => a + b, 0);
  const funnel: [string, number][] = [["Signed up", s.people], ["Made a plan", s.set_up], ["Checked in at least once", s.checked_ever], ["Checked in on 7 or more days", s.regulars], ["Opened it this week", s.week]];
  const uses: [string, number][] = [["Daily habits", s.uses.habits], ["Gratitude", s.uses.gratitude], ["Weekly check-in", s.uses.weekly], ["Three-month review", s.uses.review], ["Word for the year", s.uses.word], ["Social post planner", s.uses.socials], ["Reminders on", s.uses.reminders]];
  const hours = Object.entries(s.hours).map(([h, n]) => [Number(h), n] as const).sort((a, b) => a[0] - b[0]);
  return (
    <main className="ad">
      <section className="hero"><div className="band"><div className="in stack">
        <div className="row sp"><Link className="l" href="/today">Open the planner</Link><button type="button" className="b q s" onClick={() => { setSt("loading"); void load(); }}>Refresh</button></div>
        <div><p className="tag">Owner dashboard · {me}</p><h1>{s.people} {s.people === 1 ? "person has" : "people have"} signed up</h1>
          <p className="lead gap">{s.today} opened MyPlans today and {s.checked_today} checked in. {back == null ? "Come back once people have been here a week to see who keeps coming." : `${back}% of people who joined over a week ago came back this week.`}</p></div>
        <Health s={s} />
      </div></div></section>
      <section className="band"><div className="in stack">
        <div className="nums ad-nums">{([[s.joined_week, "joined this week", `${s.joined_today} today`], [s.today, "opened it today", `${s.week} this week, ${s.month} this month`], [s.checked_today, "checked in today", `${s.checked_week} this week`], [s.habit_ticks_week, "habits ticked this week", `${s.check_ins} check-ins all time`], [back == null ? "–" : `${back}%`, "keep coming back", `${s.returned} of ${s.could_return} who joined over a week ago`]] as const).map(([n, t, sub]) => <div key={t}><b>{n}</b>{t}<span>{sub}</span></div>)}</div>

        <div className="ad-two">
          <div className="stack"><h2>From sign-up to habit</h2><p className="soft">Where people stop. The biggest drop is the thing to fix first.</p>
            <div>{funnel.map(([t, n]) => <div className="ad-bar" key={t}><div className="row sp"><span>{t}</span><b>{n} <span className="tag">{pc(n, s.people)}%</span></b></div><div className="pr"><i style={{ width: `${pc(n, s.people)}%` }} /></div></div>)}</div></div>
          <div className="stack"><h2>What people use</h2><p className="soft">Out of the {s.people} who signed up.</p>
            <div>{uses.map(([t, n]) => <div className="ad-bar" key={t}><div className="row sp"><span>{t}</span><b>{n} <span className="tag">{pc(n, s.people)}%</span></b></div><div className="pr"><i style={{ width: `${pc(n, s.people)}%` }} /></div></div>)}</div></div>
        </div>

        <Chart days={s.days} />

        <div className="ad-two">
          <div className="stack"><h2>How people felt this week</h2>
            {feels ? <><div className="mix feelmix" aria-hidden="true">{s.feels_week.map((n, i) => n > 0 && <i key={i} style={{ flex: n, background: FEEL[i].color }} />)}</div>
              <div className="lg">{FEEL.map((f, i) => <span key={f.name} style={{ "--f": f.color } as React.CSSProperties}><i />{f.name} {s.feels_week[i]}</span>)}</div>
              <p className="soft sm">If many people feel tired or hard, a kind word to everyone could help.</p></> : <p className="soft">No check-ins this week yet.</p>}</div>
          <div className="stack"><h2>Reminders</h2>
            <p><b>{s.uses.reminders}</b> people turned them on, on <b>{s.phones}</b> {s.phones === 1 ? "phone" : "phones"}. <b>{s.sent_today}</b> sent today.</p>
            {hours.length > 0 && <div><b className="sm">Times people chose</b><div className="ideas">{hours.map(([h, n]) => <span key={h}>{hourName(h)}: {n}</span>)}</div></div>}
            <p className="soft sm">A reminder only goes to people who haven&apos;t checked in yet that day. On iPhone, people must add MyPlans to their home screen first.</p></div>
        </div>

        <People people={people} />

        <div className="stack panel"><h2>Good to know</h2>
          <ul className="ad-notes">
            <li><b>Removing someone:</b> Supabase, Authentication, Users, then delete. Their plan and reminders go with them. People can also delete themselves in Settings.</li>
            <li><b>Backups:</b> the free Supabase plan has no automatic backups. Every person&apos;s plan is also kept on their own phone, and they can copy a backup in Settings.</li>
            <li><b>Sleeping database:</b> free Supabase projects pause after 7 quiet days. The hourly reminder job above keeps it awake. If it ever pauses, open Supabase and press Restore.</li>
            <li><b>Sign-in emails:</b> codes come from your Gmail. If people say no code arrived, check Supabase, Authentication, Logs, and ask them to look in spam.</li>
            <li><b>Privacy:</b> this page never shows what people wrote. Keep it that way, because the privacy page promises it.</li>
          </ul></div>
      </div></section>
    </main>
  );
}

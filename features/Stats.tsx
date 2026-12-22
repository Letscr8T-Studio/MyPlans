"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { at, show } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

interface Numbers { people: number; joined_week: number; today: number; week: number; could_return: number; returned: number; days: { day: string; n: number }[] }

export function Stats() {
  const [s, setS] = useState<Numbers | null | undefined>();
  useEffect(() => { const db = supabase(); if (!db) return setS(null); void db.rpc("stats").then(({ data, error }) => setS(error ? null : data)); }, []);
  if (s === undefined) return <div className="open">Counting</div>;
  if (!s) return <main className="sheet"><div className="card stack"><h1>Only for the owner</h1><p>Sign in with the owner&apos;s email to see the numbers.</p><Link className="b" href="/signin">Sign in</Link></div></main>;
  const top = Math.max(1, ...s.days.map((d) => d.n)), back = s.could_return ? Math.round((s.returned / s.could_return) * 100) : null;
  return (
    <main><section className="hero"><div className="band"><div className="in"><Link className="l" href="/today">Back to my plan</Link><h1>{back == null ? `${s.people} signed up so far` : `${back}% keep coming back`}</h1>
      <p className="lead">{back == null ? "Come back in a week to see who returns." : `${s.returned} of the ${s.could_return} people who joined over a week ago opened MyPlans in the last 7 days.`}</p></div></div></section>
      <section className="band"><div className="in"><div className="nums">{[[s.people, "signed up"], [s.joined_week, "joined this week"], [s.week, "opened it this week"], [s.today, "opened it today"]].map(([n, t]) => <div key={t}><b>{n}</b>{t}</div>)}</div>
        <h2 className="gap">People each day, last 30 days</h2><div className="bars plain" role="img" aria-label={`People each day for 30 days, highest ${top}`}>{s.days.map((d) => <i key={d.day} className={d.n ? undefined : "r0"} title={`${show(at(d.day))}: ${d.n}`} style={d.n ? { height: `${(d.n / top) * 100}%` } : undefined} />)}</div><div className="bl ends"><span>{show(at(s.days[0].day))}</span><span>Today</span></div>
        <p className="soft gap">Only people who signed in are counted. Nobody&apos;s plans are shown here.</p></div></section></main>
  );
}

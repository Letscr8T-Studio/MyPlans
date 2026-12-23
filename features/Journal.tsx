"use client";
import Link from "next/link";
import { CardHead, Face, Hero } from "@/components/ui";
import { YearGrid } from "@/components/YearGrid";
import { FEEL } from "@/lib/constants";
import { DAY, at, dayOfYear, show, today } from "@/lib/dates";
import { checkIns, dayId, plural } from "@/lib/plan";
import { useStore } from "@/lib/store";

/** One thing they were grateful for on an earlier day. A different one each day. */
function Remember() {
  const docs = useStore((s) => s.docs), t = today(), old = checkIns(docs).filter((d) => d.good && d.id !== dayId(t));
  if (!old.length) return null;
  const one = old[Math.floor(t / DAY) % old.length];
  return <div className="card look"><p className="tag">Remember this?</p><p className="mem">{one.good}</p><p className="soft">{show(at(one.id.slice(1)), { weekday: "long", day: "numeric", month: "long" })}</p></div>;
}

function Jar() {
  const docs = useStore((s) => s.docs), notes = checkIns(docs).filter((d) => d.good).reverse();
  return (
    <div className="card">
      <CardHead icon="heart" tone="rose" title="Gratitude jar" sub={notes.length ? `${plural(notes.length, "thing")} you were grateful for, newest first.` : "Each day on your Today page, write one thing you're grateful for. They're all kept here."} />
      {notes.map((d) => <div className="li" key={d.id}><time>{show(at(d.id.slice(1)))}</time><span className="g">{d.good}</span>{d.feel != null && <span className="one sm-face" title={FEEL[d.feel].name}><Face feel={d.feel} /></span>}</div>)}
      {!notes.length && <Link className="b q gap" href="/today">Go to Today</Link>}
    </div>
  );
}

export function Journal() {
  const n = dayOfYear();
  return (
    <Hero title="Journal" text="How each day felt, and what you were grateful for. You fill it in a few seconds a day on your Today page.">
      <Remember />
      <div className="tdy">
        <div className="card"><CardHead icon="smile" tone="amber" title="How your year felt" sub={`Each dot is a day, coloured by the face you tapped. Tap a dot to read that day.${n < 1 ? " The top row is this December, for practice." : ""}`} /><YearGrid /></div>
        <Jar />
      </div>
    </Hero>
  );
}

"use client";
import { CardHead, Face, Field, Hero, Icon } from "@/components/ui";
import { YearGrid } from "@/components/YearGrid";
import { FEEL } from "@/lib/constants";
import { DAY, JAN1, at, dayOfYear, show, today } from "@/lib/dates";
import { checkIns, dayId, plural } from "@/lib/plan";
import { useStore } from "@/lib/store";

/** One thing they were grateful for on an earlier day. A different one each day. */
function Remember() {
  const docs = useStore((s) => s.docs), t = today(), old = checkIns(docs).filter((d) => d.good && d.id !== dayId(t));
  if (!old.length) return null;
  const one = old[Math.floor(t / DAY) % old.length];
  return <div className="card look"><p className="tag">Remember this?</p><p className="mem">{one.good}</p><p className="soft">{show(at(one.id.slice(1)), { weekday: "long", day: "numeric", month: "long" })}</p></div>;
}

/** Every note, newest first, with today's written right here (it's the same note as on the Today page). */
function Jar() {
  const docs = useStore((s) => s.docs), t = today(), notes = checkIns(docs).filter((d) => d.good && d.id !== dayId(t)).reverse();
  return (
    <div className="card" id="jar">
      <CardHead icon="heart" tone="rose" title="Gratitude jar" sub={notes.length ? `${plural(notes.length, "thing")} you were grateful for, newest first.` : t < JAN1 ? "Write one thing you're grateful for each day. From 1 January 2027, they're all kept here." : "Write one thing you're grateful for each day. They're all kept here."} />
      <Field className="grat" doc={dayId(t)} name="good" base={{ k: "d" }} label={<><Icon name="heart" />Today I&apos;m grateful for</>} placeholder="e.g. A call from my sister" maxLength={200} />
      {notes.map((d) => <div className="li" key={d.id}><time>{show(at(d.id.slice(1)))}</time><span className="g">{d.good}</span>{d.feel != null && <span className="one sm-face" title={FEEL[d.feel].name}><Face feel={d.feel} /></span>}</div>)}
    </div>
  );
}

export function Journal() {
  const n = dayOfYear();
  return (
    <Hero title="Journal" text="How each day felt, and what you were grateful for. It takes a few seconds a day, here or on your Today page.">
      <Remember />
      <div className="tdy">
        <div className="card"><CardHead icon="smile" tone="amber" title="How your year felt" sub={`Each dot is a day, coloured by the face you tapped. Tap a dot to read that day.${n < 1 ? " It starts on 1 January 2027, so the first dot fills in then." : ""}`} /><YearGrid /></div>
        <Jar />
      </div>
    </Hero>
  );
}

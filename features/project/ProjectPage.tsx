"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Field, Seg } from "@/components/ui";
import { ROLE, ROLES } from "@/lib/constants";
import { PART, PART_MONTH, thisPart } from "@/lib/dates";
import { current, fmt, isSolid, num, pace, partGoal, progress } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { move, setRole } from "../actions";
import { BigDates } from "./BigDates";
import { Work } from "./Work";

const IDEAS = ["10 paying customers", "The new version is live", "50 paying customers", "The year's number, reached"];

function Wants({ p }: { p: Project }) {
  const now = thisPart(), later = [0, 1, 2, 3].filter((i) => i > now && p.q[i] !== "p");
  const box = (i: number) => <Field key={i} doc={p.id} name={`g${i}`} area label={`By the end of ${PART_MONTH[i]}, I want`} placeholder={IDEAS[i]} />;
  const number = { type: "number", step: "any", inputMode: "decimal" } as const;
  return (
    <div className="stack"><h2>What you want</h2>
      <div className="now3">{p.q[now] === "p" ? <p>This one is saved for later, so there is nothing to do until you move it to Main or Keep going.</p> : box(now)}</div>
      {later.length > 0 && <details open={later.some((i) => partGoal(p, i))}><summary>Plan further ahead, if you already know</summary><div className="stack">{later.map(box)}</div></details>}
      <Field doc={p.id} name="goal" area label="By the end of 2027, I hope" placeholder="Not sure yet? Leave it. It gets clearer as the months go." />
      <Field doc={p.id} name="whyy" area label="Why does it matter to you?" placeholder="The reason you will need in a bad week." />
      <div className="f4"><Field doc={p.id} name="unit" label="What you count" placeholder="customers" /><Field doc={p.id} name="from" label="Starting at" {...number} /><Field doc={p.id} name="now" label="Now" {...number} /><Field doc={p.id} name="to" label="Target" {...number} /></div>
      <div className="f2"><Field doc={p.id} name="by" label="By when" type="date" min="2026-12-01" max="2028-12-31" /></div>
      <h3>When it gets hard</h3>
      <div className="f2"><Field doc={p.id} name="if" area label="If this happens" placeholder="I miss two days of posting" /><Field doc={p.id} name="then" area label="Then I will" placeholder="film three short ones on Saturday morning" /></div>
    </div>
  );
}

/** The name wraps onto more lines on a phone instead of being cut off, and grows as you type. */
function ProjectName({ p }: { p: Project }) {
  const ref = useRef<HTMLTextAreaElement>(null), patch = useStore((s) => s.patch);
  const fit = () => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; } };
  useLayoutEffect(fit, [p.name]);
  useEffect(() => { addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);
  return <label htmlFor={`${p.id}-name`}><span className="vh">Project name</span><textarea ref={ref} id={`${p.id}-name`} rows={1} maxLength={80} value={p.name ?? ""} onChange={(e) => patch(p.id, { name: e.target.value.replace(/\s*\n\s*/g, " ") })} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} /></label>;
}

function Place({ p }: { p: Project }) {
  return (
    <div className="panel stack"><h2>Its place in the year</h2>
      {PART.map((name, i) => <div key={name}><b className="sm">{name}</b><Seg label={name} options={ROLES.map((r) => [r, ROLE[r]] as const)} value={p.q[i]} onPick={(r) => setRole(p, i, r)} /></div>)}
      <div><h3>Is the plan solid?</h3><ul className="chk">{isSolid(p).map(([ok, text]) => <li key={text} className={ok ? "y" : undefined}>{text}</li>)}</ul></div></div>
  );
}

export function ProjectPage() {
  const id = useSearchParams().get("id") ?? "", router = useRouter(), remove = useStore((s) => s.remove);
  const p = useStore((s) => { const d = s.docs[id]; return d?.k === "p" && !d.del ? d : null; });
  if (!p) return <section className="hero"><div className="band"><div className="in stack"><h1>Not here</h1><p>This project was deleted or belongs to another plan.</p><Link className="b" href="/year">Back to the year</Link></div></div></section>;
  const done = progress(p);
  const drop = () => { const undo = remove(p.id); router.push("/year"); say(`${p.name} deleted`, undo); };
  return (
    <>
      <section className="hero ph"><div className="band"><div className="in"><Link className="l" href="/year">Back to the year</Link>
        <ProjectName p={p} />
        {done != null && <><div className="row sp num"><b>{fmt(current(p))} of {fmt(num(p.to)!)} {p.unit}</b><span>{pace(p)}</span></div><div className="pr"><i style={{ width: `${done * 100}%` }} /></div></>}
      </div></div></section>
      <section className="band"><div className="in two"><Wants p={p} /><Place p={p} /></div></section>
      <section className="band top0"><div className="in two"><Work p={p} />
        <div><BigDates p={p} /><Field className="gap" doc={p.id} name="notes" area label="Notes" placeholder="Links, ideas, people to call" />
          <div className="row gap"><button type="button" className="l" onClick={() => move(p, -1)}>Move up the list</button><button type="button" className="l" onClick={() => move(p, 1)}>Move down</button><button type="button" className="l bad" onClick={drop}>Delete project</button></div></div>
      </div></section>
    </>
  );
}

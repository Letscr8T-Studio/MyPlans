"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CardHead, Field, Icon, Seg } from "@/components/ui";
import { ROLE, ROLES } from "@/lib/constants";
import { PART, PART_MONTH, PART_SHORT, thisPart } from "@/lib/dates";
import { current, fmt, num, pace, partGoal, progress } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { move, setRole } from "../actions";
import { BigDates } from "./BigDates";
import { Steps } from "./Work";

const number = { type: "number", step: "any", inputMode: "decimal" } as const;

/** The name wraps onto more lines on a phone instead of being cut off, and grows as you type. */
function GoalName({ p }: { p: Project }) {
  const ref = useRef<HTMLTextAreaElement>(null), patch = useStore((s) => s.patch);
  const fit = () => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; } };
  useLayoutEffect(fit, [p.name]);
  useEffect(() => { addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);
  return <label htmlFor={`${p.id}-name`} className="gp-name"><span className="vh">Goal name</span><textarea ref={ref} id={`${p.id}-name`} rows={1} maxLength={80} value={p.name ?? ""} onChange={(e) => patch(p.id, { name: e.target.value.replace(/\s*\n\s*/g, " ") })} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} /></label>;
}

/** What they want by the end of these three months, and the number that shows it, with a quick +1. */
function Aim({ p }: { p: Project }) {
  const part = thisPart(), patch = useStore((s) => s.patch), done = progress(p), to = num(p.to), [nums, setNums] = useState(false);
  if (p.q[part] === "p") return <div className="card"><CardHead icon="goal" tone="rose" title="Saved for later" sub="Nothing to do on this one for now. When you're ready, change it under More options." /></div>;
  const bump = (by: number) => patch(p.id, { now: String(Math.max(0, current(p) + by)), ...(p.from == null || p.from === "" ? { from: "0" } : {}) });
  return (
    <div className="card">
      <CardHead icon="goal" tone="rose" title="What I want" sub={`By the end of ${PART_MONTH[part]}`} />
      <Field doc={p.id} name={`g${part}`} area label={<span className="vh">By the end of {PART_MONTH[part]}, I want</span>} placeholder="e.g. 10 paying customers" />
      {to != null && !nums ? <div className="count">
        <div className="row sp"><b className="big">{fmt(current(p))}<small> of {fmt(to)} {p.unit}</small></b>
          <div className="pm"><button type="button" aria-label="Take one away" onClick={() => bump(-1)}>−</button><button type="button" aria-label="Add one" onClick={() => bump(1)}>+</button></div></div>
        {done != null && <div className="meter" aria-hidden="true"><i style={{ width: `${done * 100}%` }} /></div>}
        <div className="row sp"><span className="soft sm">{pace(p)}</span><button type="button" className="l sm" onClick={() => setNums(true)}>Change numbers</button></div>
      </div> : nums || to != null ? <div className="count">
        <div className="f3"><Field doc={p.id} name="now" label="Now" placeholder="0" {...number} /><Field doc={p.id} name="to" label="Target" placeholder="10" {...number} /><Field doc={p.id} name="unit" label="Counting" placeholder="customers" maxLength={20} /></div>
        <div className="row"><button type="button" className="b s" onClick={() => setNums(false)}>Done</button></div>
      </div> : <button type="button" className="l sm add-n" onClick={() => setNums(true)}>+ Add a number to count (optional)</button>}
    </div>
  );
}

function Hard({ p }: { p: Project }) {
  return (
    <div className="card">
      <CardHead icon="heart" tone="amber" title="When it gets hard" sub="Decide now, so one bad week doesn't stop you." />
      <div className="stack">
        <Field doc={p.id} name="whyy" area label="Why this matters to me" placeholder="The reason you'll need on a bad day" />
        <Field doc={p.id} name="if" area label="If this happens" placeholder="e.g. I miss two days" />
        <Field doc={p.id} name="then" area label="Then I will" placeholder="e.g. catch up on Saturday morning" />
      </div>
    </div>
  );
}

/** Everything else: where it sits in the year, further plans, notes, order and delete. Folded away. */
function MoreOptions({ p, onDelete }: { p: Project; onDelete: () => void }) {
  const now = thisPart(), later = [0, 1, 2, 3].filter((i) => i > now && p.q[i] !== "p");
  return (
    <details className="card more-o">
      <summary><span className="ci" data-tone="blue"><Icon name="settings" /></span><b>More options</b><Icon name="chev" className="chev" /></summary>
      <div className="stack">
        <div className="stack"><h3>Its place in the year</h3><p className="soft sm">Main gets your best hours. Keep going just ticks along. Later waits without guilt.</p>
          {PART.map((name, i) => <div key={name}><b className="sm">{name}</b><Seg label={name} options={ROLES.map((r) => [r, ROLE[r]] as const)} value={p.q[i]} onPick={(r) => setRole(p, i, r)} /></div>)}</div>
        {later.map((i) => <Field key={i} doc={p.id} name={`g${i}`} area label={`By the end of ${PART_MONTH[i]}, I want`} placeholder="Leave it if you're not sure yet" />)}
        <Field doc={p.id} name="goal" area label="By 31 December 2027, I hope" placeholder="Not sure yet? Leave it. It gets clearer as the months go." />
        <Field doc={p.id} name="notes" area label="Notes" placeholder="Links, ideas, people to call" />
        <div className="row"><button type="button" className="l" onClick={() => move(p, -1)}>Move up my list</button><button type="button" className="l" onClick={() => move(p, 1)}>Move down</button></div>
        <div><button type="button" className="b q bad" onClick={onDelete}>Delete this goal</button></div>
      </div>
    </details>
  );
}

export function ProjectPage() {
  const id = useSearchParams().get("id") ?? "", router = useRouter(), remove = useStore((s) => s.remove);
  const p = useStore((s) => { const d = s.docs[id]; return d?.k === "p" && !d.del ? d : null; });
  if (!p) return <section className="hero"><div className="band"><div className="in stack"><h1>Not here</h1><p>This goal was deleted or belongs to another plan.</p><Link className="b" href="/year">Back to my goals</Link></div></div></section>;
  const part = thisPart(), role = p.q[part];
  const drop = () => { const undo = remove(p.id); router.push("/year"); say(`${p.name} deleted`, undo); };
  return (
    <section className="page goalp"><div className="in">
      <header className="ph-h">
        <Link className="back" href="/year"><Icon name="chev" className="chev" />My goals</Link>
        <p className="ov"><span className="rchip" data-role={role}>{ROLE[role]}</span> {PART_SHORT[part]} 2027</p>
        <GoalName p={p} />
        {!partGoal(p, part) && role !== "p" && <p className="soft">Fill in the two cards below. That&apos;s all you need. The rest is optional.</p>}
      </header>
      <div className="tdy">
        <div className="col"><Aim p={p} /><Steps p={p} /></div>
        <div className="col"><Hard p={p} /><BigDates p={p} /><MoreOptions p={p} onDelete={drop} /></div>
      </div>
    </div></section>
  );
}

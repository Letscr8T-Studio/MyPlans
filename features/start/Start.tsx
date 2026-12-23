"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Seg } from "@/components/ui";
import { ROLE, ROLES } from "@/lib/constants";
import { PART, PART_ISO, PART_MONTH, thisPart } from "@/lib/dates";
import { hasPlan, newProject, uid } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import type { Doc, Role } from "@/lib/types";

interface Item { name: string; role: Role; goal: string; to: string; unit: string; step: string }
const blank = (name: string): Item => ({ name, role: "s", goal: "", to: "", unit: "", step: "" });
/** An example that fits the project's name, so it reads as an idea for this project. First match wins. */
const EXAMPLES: [RegExp, { goal: string; to: string; unit: string; step: string }][] = [
// Kept short so they fit on a small phone without being cut off.
  [/pray|bible|church|god|faith|spirit|devotion|\bfast|worship|jesus|christ|scripture|ministry|gospel/, { goal: "Pray every morning", to: "60", unit: "mornings", step: "Pray before my phone" }],
  [/sav|money|financ|debt|rent|invest|budget|naira|loan|income|salary/, { goal: "Save 300,000 naira", to: "300000", unit: "naira", step: "Save every Friday" }],
  [/business|startup|shop|store|customer|sales|sell|brand|launch|client|company|\bapp\b|product|market/, { goal: "10 paying customers", to: "10", unit: "customers", step: "Call five shops" }],
  [/post|youtube|tiktok|instagram|content|blog|writ|podcast|video|channel|book/, { goal: "Post 24 videos", to: "24", unit: "videos", step: "Make two videos" }],
  [/study|school|course|exam|degree|learn|read|certif|class|university|masters|skill/, { goal: "Finish the course", to: "12", unit: "lessons", step: "Study on Saturday" }],
  [/health|gym|fit|weight|\brun|walk|exercise|diet|sleep|water|body/, { goal: "Walk 5km non-stop", to: "5", unit: "km", step: "Walk 3 evenings" }],
  [/family|wife|husband|child|kids|parent|mum|mom|dad|marriage|friend|relationship|home/, { goal: "Weekly family evening", to: "12", unit: "evenings", step: "One evening, no phones" }],
  [/job|career|work|promotion|\bcv\b|interview/, { goal: "Apply to 30 jobs", to: "30", unit: "applications", step: "Send 5 applications" }],
];
const OTHER = { goal: "The first part done", to: "", unit: "", step: "2 hours every Saturday" };
const exampleFor = (name: string) => EXAMPLES.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? OTHER;

export function Start() {
  const router = useRouter(), ready = useStore((s) => s.ready), had = useStore((s) => hasPlan(s.docs)), put = useStore((s) => s.put);
  const [step, setStep] = useState(0), [name, setName] = useState(""), [text, setText] = useState(""), [items, setItems] = useState<Item[]>([]), [soc, setSoc] = useState(false);
  const local = useStore((s) => s.owner === "local");
  // Someone with a plan already doesn't need the questions. Step 4 is the "plan is ready" screen, shown after they finish.
  useEffect(() => { if (ready && had && step < 4) router.replace("/today"); }, [ready, had, step, router]);
  useEffect(() => { scrollTo(0, 0); }, [step]);
  const set = (i: number, c: Partial<Item>) => setItems(items.map((x, n) => (n === i ? { ...x, ...c } : x)));
  const main = items.filter((x) => x.role === "f").length, part = thisPart();
  const next = () => {
    const names = [...new Set(text.split("\n").map((s) => s.trim().slice(0, 80)).filter(Boolean))];
    setItems(names.map((n) => items.find((x) => x.name === n) ?? blank(n))); setStep(names.length ? 2 : 3);
  };
  const finish = () => {
    const list: Doc[] = items.map((x, i) => {
      const p = newProject(x.name, x.role, i), f = x.role === "f";
      return { ...p, ...(f && { [`g${part}`]: x.goal.trim(), to: x.to, unit: x.unit.trim(), from: x.to ? "0" : "", now: x.to ? "0" : "", by: PART_ISO[part] }), tasks: f && x.step.trim() ? [{ id: uid(), t: x.step.trim(), s: "", n: 1 }] : [] };
    });
    put({ id: "meta", k: "s", name: name.trim(), title: name.trim() ? `${name.trim()}'s 2027` : "My 2027", soc }, ...list);
    // Not signed in yet: offer to save it to an account now that there's something worth keeping.
    if (canSignIn && local) return setStep(4);
    say("Your plan is ready"); router.replace("/today");
  };
  const Back = ({ to }: { to: number }) => <button type="button" className="b q" onClick={() => setStep(to)}>Back</button>;
  return (
    <main className="sheet"><div className="card stack">
      <div className="steps" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} data-on={i <= step || undefined} />)}</div>
      {step === 0 && <form className="stack" onSubmit={(e) => { e.preventDefault(); setStep(1); }}><h1>What should we call you?</h1><label htmlFor="w-n" className="vh">First name</label><input id="w-n" autoFocus autoComplete="given-name" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" />
        <div className="stack"><b>Do you want a social media post planner?</b><p className="sm soft">A calendar to plan what you post and when, on Instagram, TikTok, YouTube, WhatsApp status and more. You can turn it on or off later in Settings.</p><Seg label="Plan social media posts" options={[["n", "No"], ["y", "Yes"]] as const} value={soc ? "y" : "n"} onPick={(v) => setSoc(v === "y")} /></div><div className="row"><button className="b">Next</button></div></form>}
      {step === 1 && <form className="stack" onSubmit={(e) => { e.preventDefault(); next(); }}><h1>What do you want to do in 2027?</h1><p className="soft">One per line. Include everything: work, study, family, faith. You&apos;ll choose next.</p><label htmlFor="w-t" className="vh">Your list</label><textarea id="w-t" autoFocus rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={"My business\nFinish my course\nPray every morning\nSave for rent"} /><div className="row"><button className="b">{text.trim() ? "Next, choose three" : "Skip for now"}</button><Back to={0} /></div></form>}
      {step === 2 && <><h1>Which three come first?</h1><p className="soft">For {PART[part]}. Main gets your best hours. Keep going just ticks along. Later waits without guilt.</p><p className={main > 3 ? "late" : undefined}><b>{main} main{main > 3 && ", aim for 3"}</b></p>
        <div>{items.map((x, i) => <div className="wz" key={x.name}><b>{x.name}</b><Seg label={x.name} options={ROLES.map((r) => [r, ROLE[r]] as const)} value={x.role} onPick={(role) => set(i, { role })} /></div>)}</div><div className="row"><button type="button" className="b" onClick={() => (main ? setStep(3) : finish())}>{main ? "Next" : "Open my plan"}</button><Back to={1} /></div></>}
      {step === 3 && <form className="stack" onSubmit={(e) => { e.preventDefault(); finish(); }}><h1>{main ? "Just the next three months" : "That's all we need"}</h1><p className="soft">{main ? "Don't worry about December yet. Rough is fine and you can change it later. The weekly step is what you'll tick on your Today page." : "You can add goals any time. Start by telling us how today feels."}</p>
        {items.map((x, i) => { if (x.role !== "f") return null; const ex = exampleFor(x.name); return <div className="wz stack" key={x.name}><h3>{x.name}</h3>
          <label htmlFor={`g${i}`}>By the end of {PART_MONTH[part]}, I want<input id={`g${i}`} value={x.goal} onChange={(e) => set(i, { goal: e.target.value })} placeholder={`e.g. ${ex.goal}`} /></label>
          <div className="f2"><label htmlFor={`n${i}`}>Number (if any)<input id={`n${i}`} type="number" step="any" inputMode="decimal" value={x.to} onChange={(e) => set(i, { to: e.target.value })} placeholder={ex.to} /></label><label htmlFor={`u${i}`}>What you count<input id={`u${i}`} value={x.unit} onChange={(e) => set(i, { unit: e.target.value })} placeholder={ex.unit} /></label></div>
          <label htmlFor={`s${i}`}>One thing I will do every week<input id={`s${i}`} value={x.step} onChange={(e) => set(i, { step: e.target.value })} placeholder={`e.g. ${ex.step}`} /></label></div>; })}
        <div className="row"><button className="b">Open my plan</button><Back to={items.length ? 2 : 1} /></div></form>}
      {step === 4 && <div className="stack ready"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" /><path d="M14 25l7 7 13-15" /></svg><h1>Your plan is ready</h1>
        <p>Add your email so you never lose it. Then it&apos;s safe if you change phones, you can open it anywhere, and you can get a daily reminder.</p><p className="sm soft">We&apos;ll email you a short code. No password.</p>
        <div className="row"><Link className="b" href="/signin">Save my plan</Link><Link className="b q" href="/today">Later</Link></div></div>}
    </div></main>
  );
}

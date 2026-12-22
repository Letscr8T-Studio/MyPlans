"use client";
import { useState } from "react";
import { Hero, Seg } from "@/components/ui";
import { STAGES } from "@/lib/constants";
import { DAY, YEAR, at, iso, show, today } from "@/lib/dates";
import { plural, posts, uid } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Post } from "@/lib/types";
import { PostDialog } from "./PostDialog";
import { PostRow } from "./PostRow";
import { PostingDays } from "./PostingDays";

const startMonth = () => { const d = new Date(); return d.getFullYear() < YEAR ? 0 : d.getFullYear() > YEAR ? 11 : d.getMonth(); };

function Calendar({ month, list, onOpen }: { month: number; list: Post[]; onOpen: (p: Partial<Post>) => void }) {
  const first = Date.UTC(YEAR, month, 1), days = new Date(Date.UTC(YEAR, month + 1, 0)).getUTCDate(), lead = (new Date(first).getUTCDay() + 6) % 7;
  return (
    <div className="cal">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div className="wd" key={d}>{d}</div>)}
      {Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => {
        const n = i - lead + 1, t = first + (n - 1) * DAY;
        if (n < 1 || n > days) return <div className="dy o" key={i} />;
        return <div className={`dy${t === today() ? " t" : ""}`} key={i}><button type="button" className="dn" aria-label={`Add a post on ${show(t)}`} onClick={() => onOpen({ d: iso(t) })}><b>{n}</b><span>+</span></button>
          {list.filter((p) => at(p.d!) === t).map((p) => <button type="button" key={p.id} className={`po s${p.st ?? 0}`} onClick={() => onOpen(p)}><b>{p.pf}</b>{p.t || "Open slot"}</button>)}</div>;
      })}</div>
  );
}

function IdeaBank({ list, platform }: { list: Post[]; platform: string }) {
  const [t, setT] = useState(""), [pl, setPl] = useState(""), put = useStore((s) => s.put);
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!t.trim()) return; put({ id: `c-${uid()}`, k: "c", t: t.trim(), pl: pl.trim(), pf: platform, d: "", st: 0 }); setT(""); };
  return (
    <div><h2>Idea bank</h2><p className="soft">Ideas with no date yet. Open one to give it a day.</p>{list.map((p) => <PostRow key={p.id} post={p} />)}
      <form className="add m" onSubmit={add}><label htmlFor="i-t">New idea<input id="i-t" required value={t} onChange={(e) => setT(e.target.value)} placeholder="My first customer story" /></label><label htmlFor="i-p">Theme<input id="i-p" value={pl} onChange={(e) => setPl(e.target.value)} placeholder="Teach" /></label><button className="b">Add</button></form></div>
  );
}

function Mix({ list }: { list: Post[] }) {
  const n: Record<string, number> = {};
  list.forEach((p) => { if (p.pl) n[p.pl] = (n[p.pl] ?? 0) + 1; });
  const mix = Object.entries(n).sort((a, b) => b[1] - a[1]);
  return (
    <div className="panel"><h2>Your mix</h2>{mix.length ? <><div className="mix" aria-hidden="true">{mix.map(([k, v]) => <i key={k} style={{ flex: v }} />)}</div>{mix.map(([k, v]) => <div className="li" key={k}><span className="g">{k}</span><b>{v}</b></div>)}<p className="soft sm gap">Three to five themes is plenty. If one has taken over, fill the next slots from the others.</p></>
      : <p className="soft">Give each post a theme, such as Teach, Story or Behind the scenes. This shows whether you keep saying the same thing.</p>}</div>
  );
}

export function Posts() {
  const docs = useStore((s) => s.docs), [month, setMonth] = useState(startMonth), [pick, setPick] = useState(""), [open, setOpen] = useState<Partial<Post> | null>(null), [days, setDays] = useState(false);
  const all = posts(docs), platforms = [...new Set(all.map((p) => p.pf).filter(Boolean))] as string[], platform = platforms.includes(pick) ? pick : "", mine = all.filter((p) => !platform || p.pf === platform);
  const prefix = `${YEAR}-${String(month + 1).padStart(2, "0")}`, list = mine.filter((p) => p.d?.startsWith(prefix)), empty = list.filter((p) => !p.t).length;
  return (
    <>
      <Hero title={show(Date.UTC(YEAR, month, 1), { month: "long" })} text={"Plan your posts for Instagram, TikTok, YouTube, LinkedIn and more. " + (list.length ? `${plural(list.length, "post")} planned, ${list.filter((p) => p.st === 3).length} posted${empty ? `, ${plural(empty, "slot")} to fill` : ""}.` : "Nothing planned yet. Tap \"Set posting days\" and the slots fill in for you.")}
        aside={<div className="row"><button type="button" className="b q" disabled={!month} onClick={() => setMonth(month - 1)}>Previous</button><button type="button" className="b q" disabled={month === 11} onClick={() => setMonth(month + 1)}>Next</button><button type="button" className="b" onClick={() => setOpen({ pf: platform })}>Add a post</button></div>} />
      <section className="band"><div className="in"><div className="row sp">{platforms.length > 1 ? <Seg label="Platform" options={["", ...platforms].map((p) => [p, p || "All"] as const)} value={platform} onPick={setPick} /> : <span />}<button type="button" className="b q s" onClick={() => setDays(true)}>Set posting days</button></div>
        <Calendar month={month} list={list} onOpen={(p) => setOpen(p.id ? p : { pf: platform, ...p })} /><div className="ag">{list.map((p) => <PostRow key={p.id} post={p} />)}{!list.length && <p className="soft">No posts this month.</p>}</div>
        <div className="key plain">{STAGES.map((s, i) => <span key={s}><u className={`s${i}`} />{s}</span>)}</div></div></section>
      <section className="band top0"><div className="in two"><IdeaBank list={mine.filter((p) => !p.d)} platform={platform} /><Mix list={list} /></div></section>
      {open && <PostDialog post={open} onClose={() => setOpen(null)} />}{days && <PostingDays month={month} platform={platform} onClose={() => setDays(false)} />}
    </>
  );
}

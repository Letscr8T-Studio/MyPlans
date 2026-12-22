"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Face } from "@/components/ui";
import { FEEL } from "@/lib/constants";
import { hasPlan } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import { VERSES } from "@/lib/verses";

const YEAR = [1, 0, 1, 2, 1, 3, 1, 0, 2, 1, 4, 1, 0, 1, 3, 2, 1, 1, 0];
const mood = (i: number) => YEAR[(i * 7 + (i % 5)) % YEAR.length];

const TodayPicture = () => (
  <div className="card pic"><h3>How is today?</h3><div className="feel">{FEEL.map((f, i) => <span key={f.name} data-on={i === 1 || undefined}><Face feel={i} />{f.name}</span>)}</div><p className="fake">My sister called just to laugh</p></div>
);
const ThreePicture = () => (
  <div className="card pic"><h3>January to March</h3>{[["My small business", "f", 72], ["Finish my course", "f", 45], ["Pray before my phone", "f", 90], ["Learn to drive", "p", 0]].map(([name, role, w]) => <div className="demo" key={name as string}><span>{name}</span><i className={role as string}>{(w as number) > 0 && <b style={{ width: `${w}%` }} />}</i></div>)}<p className="soft sm">Everything else can wait until later.</p></div>
);
const PostPicture = () => (
  <div className="card pic"><h3>This week&apos;s posts</h3>{[["Tue", "Why I started", "Posted", 3], ["Thu", "Three mistakes I made", "Ready", 2], ["Sat", "A customer's story", "Idea", 0]].map(([d, t, s, n]) => <div className="li" key={d}><time>{d}</time><span className="g">{t}</span><span className={`po pill s${n}`}>{s}</span></div>)}</div>
);

export function Landing() {
  const router = useRouter(), had = useStore((s) => s.ready && hasPlan(s.docs));
  useEffect(() => { if (had) router.replace("/today"); }, [had, router]);
  return (
    <main className="land">
      <section className="top"><div className="band flat"><div className="in bar"><span className="logo">MyPlans</span>{canSignIn && <Link className="l" href="/signin">Sign in</Link>}</div></div>
        <div className="band"><div className="in"><h1>Plan your year.<br />Colour in every day.</h1><p className="lead">Pick what matters, take small steps each week, and watch 2027 fill up with colour.</p><div className="row"><Link className="b big" href="/start">Start my year</Link><span>Free. No account needed to begin.</span></div></div></div>
        <div className="faces" aria-hidden="true">{Array.from({ length: 96 }, (_, i) => <Face key={i} feel={mood(i)} />)}</div></section>
      <section className="fy"><div className="band"><div className="in pair"><div><h2>One minute a day</h2><p>Tap a face for how today felt and write one thing you&apos;re grateful for. Each day takes its colour, and what you were grateful for comes back to cheer you up.</p></div><TodayPicture /></div></div></section>
      <section className="fb"><div className="band"><div className="in pair flip"><div><h2>Three things at a time</h2><p>Write down everything you want to do, then choose three for the next three months. MyPlans turns them into steps you can do this week.</p></div><ThreePicture /></div></div></section>
      <section className="fg"><div className="band"><div className="in pair"><div><h2>Know what to post</h2><p>If you sell or create, plan your posts on a calendar, keep ideas for later, and see when you keep saying the same thing.</p></div><PostPicture /></div></div></section>
      <section className="faith"><div className="band"><div className="in"><blockquote>{VERSES[0][0]}</blockquote><p>{VERSES[0][1]}</p><p className="lead">Made by a Christian, for Christians who want a better year. There&apos;s a new scripture each week and a place for your prayer over the year.</p></div></div></section>
      <section className="end"><div className="band"><div className="in"><h2>Start with today</h2><Link className="b big" href="/start">Start my year</Link><p className="row"><Link className="l" href="/privacy">Privacy</Link></p></div></div></section>
    </main>
  );
}

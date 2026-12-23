"use client";
import "@fontsource-variable/newsreader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Face } from "@/components/ui";
import { CONTACT_EMAIL, FEEL } from "@/lib/constants";
import { hasPlan } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import { VERSES } from "@/lib/verses";

/** A round tick that draws itself after `d` seconds. With reduced motion it simply shows as done. */
const Tick = ({ d = 0, off }: { d?: number; off?: boolean }) => (
  <svg className={`tk${off ? " off" : ""}`} style={{ "--d": `${d}s` } as CSSProperties} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" /><path d="M7 12.4l3.3 3.3L17.2 8.8" />
  </svg>
);

/** A believable year of check-ins for the small grids. */
const feelOn = (m: number, d: number) => { const n = (m * 37 + d * 11 + ((m * d) % 7)) % 23; return n < 2 ? null : n < 7 ? 0 : n < 14 ? 1 : n < 18 ? 2 : n < 21 ? 3 : 4; };
const Dots = ({ months, days, upTo }: { months: number; days: number; upTo: number }) => (
  <div className="dots" style={{ gridTemplateColumns: `repeat(${days},minmax(0,1fr))` }} aria-hidden="true">
    {Array.from({ length: months * days }, (_, i) => { const m = Math.floor(i / days), d = i % days, f = i < upTo ? feelOn(m, d) : undefined; return <i key={i} className={f === undefined ? "later" : undefined} style={f != null ? { background: FEEL[f].color } : undefined} />; })}
  </div>
);

function Phone() {
  return (
    <div className="phone" aria-hidden="true">
      <div className="ph-in">
        <div className="ph-bar"><b>9:41</b><span /></div>
        <p className="ph-hi">Good morning, Ada</p>
        <p className="ph-sub">Tuesday 12 January · Day 12 of 365</p>
        <div className="ph-card"><b>How is today?</b><div className="ph-faces">{FEEL.map((f, i) => <span key={f.name} data-on={i === 1 || undefined}><Face feel={i} /></span>)}</div></div>
        <div className="ph-card"><b>My 3 tasks for today</b>
          {[["Send the invoice", 1.6], ["Call Mum", 2.3], ["Gym at 6pm", 0]].map(([t, d]) => <div className="ph-task" key={t as string}><Tick d={d as number} off={!d} /><span className={d ? "done" : undefined} style={{ "--d": `${d}s` } as CSSProperties}>{t}</span></div>)}
        </div>
        <div className="ph-card"><b>My 3 for January to March</b>
          {[["Launch my business", "6 of 10 customers", 60], ["Save 300,000 naira", "₦135,000 saved", 45], ["Pray every morning", "48 of 60 mornings", 80]].map(([t, n, w], i) => <div className="ph-goal" key={t as string}><div><span>{t}</span><small>{n}</small></div><i><b style={{ "--w": `${w}%`, "--d": `${0.5 + i * 0.25}s` } as CSSProperties} /></i></div>)}
        </div>
        <div className="ph-tabs">{["Today", "Year", "Week", "Socials", "More"].map((t, i) => <span key={t} data-on={i === 0 || undefined}>{t}</span>)}</div>
      </div>
    </div>
  );
}

const Tile = ({ k, title, text, children }: { k: string; title: string; text: string; children: ReactNode }) => (
  <article className={`tile ${k}`}><div><h3>{title}</h3><p>{text}</p></div><div className="tile-pic" aria-hidden="true">{children}</div></article>
);

/** Straight into the setup questions. Saving to an account comes after, once they have a plan worth keeping. */
const START = "/start";
const STEPS: [string, string][] = [
  ["Choose three things", "Write down everything you want from 2027, then pick the three that matter most for the next three months."],
  ["Give each one a weekly step", "Small and clear: call five shops, save every Friday, pray before your phone. Tick them off as you go."],
  ["Check in for a minute a day", "Tap how today felt, write one thing you're grateful for, and see how your whole year felt."],
];
const RESEARCH: [string, string, string][] = [
  ["35 years", "of goal research agree: a specific, hard goal beats “do my best”. So MyPlans asks for a number.", "Locke and Latham, 2002"],
  ["138 studies", "found that people who track their progress reach more of their goals, more so when it's written down.", "Harkin and others, 2016"],
  ["642 tests", "show that deciding in advance what you'll do when things go wrong helps you follow through.", "Sheeran and others, 2025"],
];

export function Landing() {
  const router = useRouter(), had = useStore((s) => s.ready && hasPlan(s.docs));
  useEffect(() => { if (had) router.replace("/today"); }, [had, router]);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const on = () => setScrolled(scrollY > 8); on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);
  return (
    <main className="lp">
      <header className="lp-nav" data-s={scrolled || undefined}><div className="lp-w">
        <span className="lp-logo"><Tick />MyPlans</span>
        <nav>{canSignIn && <Link className="lp-link" href="/signin">Sign in</Link>}<Link className="lp-btn sm" href={START}>Start free</Link></nav>
      </div></header>

      <section className="lp-hero"><div className="lp-w">
        <div className="lp-copy">
          <p className="lp-pill"><span />Your planner for 2027</p>
          <h1>Make 2027 the year you <em>follow through.</em></h1>
          <ul className="lp-checks">{["Choose three things that matter", "Turn them into one step a week", "Show up for a minute a day"].map((t, i) => <li key={t}><Tick d={0.35 + i * 0.45} />{t}</li>)}</ul>
          <div className="lp-cta"><Link className="lp-btn" href={START}>Start my year<span aria-hidden="true">→</span></Link><p>Free. No sign-up to start.</p></div>
        </div>
        <div className="lp-stage">
          <Phone />
          <div className="chip c1"><Tick d={2.9} /><div><b>12 days in a row</b><span>Keep it going</span></div></div>
          <div className="chip c2 year"><div><b>How your year felt</b><Dots months={3} days={14} upTo={33} /></div></div>
        </div>
      </div></section>

      <section className="lp-sec"><div className="lp-w">
        <p className="lp-eye">How it works</p>
        <h2>Three moves. One calm year.</h2>
        <ol className="lp-steps">{STEPS.map(([h, t], i) => <li key={h}><span className="n">0{i + 1}</span><h3>{h}</h3><p>{t}</p></li>)}</ol>
      </div></section>

      <section className="lp-sec alt"><div className="lp-w">
        <p className="lp-eye">Everything in one place</p>
        <h2>Built for the way your year actually goes.</h2>
        <div className="bento">
          <Tile k="t-day" title="A minute a day" text="Tap a face for how today felt. Each day becomes a coloured dot, so you can see how your whole year felt at a glance.">
            <div className="mini-faces">{FEEL.map((f, i) => <span key={f.name} data-on={i === 0 || undefined}><Face feel={i} /><small>{f.name}</small></span>)}</div><Dots months={6} days={24} upTo={118} />
          </Tile>
          <Tile k="t-week" title="Weekly steps you can tick" text="Big goals become small steps. Tick them off, and see if the three months are on track.">
            {[["Call five shops", "3 of 3", 1], ["Save every Friday", "1 of 1", 1], ["Pray before my phone", "4 of 7", 0]].map(([t, n, ok]) => <div className="row-tk" key={t as string}><Tick d={0} off={!ok} /><span>{t}</span><small>{n}</small></div>)}
          </Tile>
          <Tile k="t-social" title="Plan your socials" text="Plan posts for Instagram, TikTok, YouTube and LinkedIn on one calendar. Keep ideas for later.">
            {[["Tue", "Why I started", "Instagram", "Posted", 3], ["Thu", "Three mistakes I made", "LinkedIn", "Ready", 2], ["Sat", "A customer's story", "TikTok", "Idea", 0]].map(([d, t, pf, s, n]) => <div className="row-post" key={d as string}><time>{d}</time><span>{t}<small>{pf}</small></span><i className={`po pill s${n}`}>{s}</i></div>)}
          </Tile>
          <Tile k="t-jar" title="A gratitude jar" text="Write one thing you're grateful for each day. On harder days, an old one comes back to you.">
            <figure className="note"><blockquote>“My sister called just to laugh.”</blockquote><figcaption>3 March</figcaption></figure>
          </Tile>
        </div>
      </div></section>

      <section className="lp-sec"><div className="lp-w">
        <p className="lp-eye">The method</p>
        <h2>Built on research, not hype.</h2>
        <div className="lp-research">{RESEARCH.map(([big, text, who]) => <div key={big}><b>{big}</b><p>{text}</p><small>{who}</small></div>)}</div>
      </div></section>

      <section className="lp-faith"><div className="lp-w">
        <blockquote>{VERSES[0][0]}</blockquote><p className="ref">{VERSES[0][1]}</p>
        <p className="lead">Made by a Christian, for Christians who want a better year. A new scripture each week and a place for your prayer over the year.</p>
      </div></section>

      <section className="lp-end"><div className="lp-w">
        <h2>Your year starts with one tick.</h2>
        <Link className="lp-btn" href={START}>Start my year<span aria-hidden="true">→</span></Link>
        <ul>{["Free", "Works with bad network", "No password to remember", "Your plan stays private"].map((t) => <li key={t}><Tick />{t}</li>)}</ul>
      </div></section>

      <footer className="lp-foot"><div className="lp-w">
        <div className="lp-foot-a"><span className="lp-logo"><Tick />MyPlans</span><p>Questions, ideas or a problem? Email <a href={`mailto:${CONTACT_EMAIL}?subject=MyPlans`}>{CONTACT_EMAIL}</a></p></div>
        <nav><a href={`mailto:${CONTACT_EMAIL}?subject=MyPlans`}>Contact</a><Link href="/privacy">Privacy</Link>{canSignIn && <Link href="/signin">Sign in</Link>}</nav>
      </div></footer>
    </main>
  );
}

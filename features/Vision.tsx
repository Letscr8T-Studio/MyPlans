"use client";
import Link from "next/link";
import { Field, Hero } from "@/components/ui";
import { Verse } from "@/components/Verse";
import { vision } from "@/lib/plan";
import { useStore } from "@/lib/store";

const Ask = ({ name, label, placeholder }: { name: string; label: string; placeholder?: string }) => <Field doc="vision" name={name} base={{ k: "s" }} area label={label} placeholder={placeholder} />;

/** Two things before the year starts: look back on 2026, then speak over 2027 in a letter. */
export function Vision() {
  const v = vision(useStore((s) => s.docs)), older = !!(v.work || v.life || v.self);
  return (
    <>
      <Hero title="My 2027" text="Two things to do before you plan: look back honestly on 2026, then write a letter to yourself about the year you're believing God for." />
      <section className="band"><div className="in"><p className="tag">Step 1</p><h2>Look back on 2026</h2><p className="soft below">A few honest lines. Nobody else sees this.</p>
        <div className="q3"><Ask name="best" label="What went well in 2026?" placeholder="What would you do again?" /><Ask name="hard" label="What was hard?" placeholder="What are you not carrying into 2027?" /><Ask name="less" label="What did it teach you?" placeholder="One lesson, in one line" /></div></div></section>
      <section className="dark" id="letter"><div className="band"><div className="in two"><div><p className="tag">Step 2</p><h2>My letter for 2027</h2>
        <p>Imagine it&apos;s 31 December 2027. Write to yourself about everything God did in your life this year, as if it has already happened. Your work, your family, your health, your faith. Speak it.</p><Verse index={2} /></div>
        <Field className="letter" doc="vision" name="letter" base={{ k: "s" }} area label="Dear me," placeholder={"What a year 2027 was. God did it. I...\n\nAt work...\nIn my family...\nIn my health..."} /></div></div></section>
      <section className="band"><div className="in two mid"><div><p className="tag">Step 3, if you like</p><h2>My prayer over 2027</h2><p className="soft">A short prayer to come back to when the year gets busy.</p></div><Ask name="pray" label="My prayer" placeholder="Lord, I give You this year..." /></div></section>
      {older && <section className="band"><div className="in"><h2>What a good year looks like</h2><p className="soft below">You wrote these earlier.</p><div className="q3"><Ask name="work" label="Work and money" /><Ask name="life" label="Health, faith and people" /><Ask name="self" label="Me" /></div></div></section>}
      <section className="band"><div className="in"><h2>Now turn it into goals</h2><p className="soft below">Pick up to three things from your letter to start with, from January to March.</p><Link className="b" href="/year">Go to my goals</Link></div></section>
    </>
  );
}

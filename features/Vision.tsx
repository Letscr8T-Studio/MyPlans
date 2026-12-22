"use client";
import Link from "next/link";
import { Field } from "@/components/ui";
import { Verse } from "@/components/Verse";

const Ask = ({ name, label, placeholder }: { name: string; label: string; placeholder?: string }) => <Field doc="vision" name={name} base={{ k: "s" }} area label={label} placeholder={placeholder} />;

export function Vision() {
  return (
    <>
      <section className="hero"><div className="band"><div className="in"><Field doc="vision" name="word" base={{ k: "s" }} className="wordbox" label="My word for 2027" maxLength={14} placeholder="Finish" autoComplete="off" /><p className="soft">One word to remind you what this year is about, like Finish, Grow, Rest or Build. It shows on your Today page.</p></div></div></section>
      <section className="band bottom0"><div className="in two mid"><Verse index={0} /><Ask name="pray" label="My prayer over 2027" placeholder="Lord, I give You this year..." /></div></section>
      <section className="band"><div className="in"><h2>Before you plan, look back</h2><div className="q3"><Ask name="best" label="What went right in 2026?" placeholder="What would you repeat?" /><Ask name="hard" label="What drained you?" placeholder="What are you not carrying into 2027?" /><Ask name="less" label="What did it teach you?" placeholder="One lesson, in one line" /></div></div></section>
      <section className="dark"><div className="band"><div className="in two"><h2>It&apos;s 31 December 2027. Write to yourself about the year you had.</h2><Field className="letter" doc="vision" name="letter" base={{ k: "s" }} area label="Write as if it already happened" placeholder="This was the year I..." /></div></div></section>
      <section className="band"><div className="in"><h2>What a good year looks like</h2><div className="q3"><Ask name="work" label="Work and money" /><Ask name="life" label="Health, faith and people" /><Ask name="self" label="Me" /></div><p className="gap"><Link className="b" href="/year">Turn it into projects</Link></p></div></section>
    </>
  );
}

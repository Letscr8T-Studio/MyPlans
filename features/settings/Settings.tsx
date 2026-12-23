"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { InstallCard } from "@/components/Cards";
import { Palettes } from "@/components/Footer";
import { Field, Hero, Seg } from "@/components/ui";
import { CONTACT_EMAIL } from "@/lib/constants";
import { socialsOn } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { canSignIn, supabase } from "@/lib/supabase";
import { Account } from "./Account";
import { Backup } from "./Backup";
import { Reminders } from "./Reminders";

export function Settings() {
  const [email, setEmail] = useState<string | null>(null), base = { k: "s" };
  const soc = useStore((s) => socialsOn(s.docs)), patch = useStore((s) => s.patch);
  useEffect(() => { void supabase()?.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null)); }, []);
  return (
    <>
      <Hero title="Settings" />
      <section className="band"><div className="in two">
        <div className="stack wide">
          <div className="stack"><h2>You</h2><Field doc="meta" name="name" base={base} label="What should we call you?" placeholder="Your first name" maxLength={30} autoComplete="given-name" /><div><b className="sm">Your colours</b><Palettes /></div>
            <div className="stack"><b className="sm">Social media post planner</b><p className="sm soft">A calendar to plan what you post and when.</p><Seg label="Social media planner" options={[["y", "Show"], ["n", "Hide"]] as const} value={soc ? "y" : "n"} onPick={(v) => patch("meta", { soc: v === "y" }, base)} /></div></div>
          {canSignIn && <Reminders signedIn={!!email} />}
          <InstallCard />
        </div>
        <div className="stack wide">{canSignIn ? <Account email={email} /> : <div className="panel stack"><h2>Your plan</h2><p>It is saved on this device only. Copy a backup now and then.</p></div>}<Backup />
          <div className="stack"><h2>About</h2><p>Made by a Christian, for Christians who want a better year.</p><p>Questions, ideas or a problem? Email <a className="l" href={`mailto:${CONTACT_EMAIL}?subject=MyPlans`}>{CONTACT_EMAIL}</a></p><div className="row"><Link className="l" href="/privacy">Privacy</Link></div></div></div>
      </div></section>
    </>
  );
}

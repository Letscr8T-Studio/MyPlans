"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { InstallCard } from "@/components/Cards";
import { Palettes } from "@/components/Footer";
import { Field, Hero } from "@/components/ui";
import { CONTACT_EMAIL, SUPPORT_URL } from "@/lib/constants";
import { canSignIn, supabase } from "@/lib/supabase";
import { Account } from "./Account";
import { Backup } from "./Backup";
import { Reminders } from "./Reminders";

export function Settings() {
  const [email, setEmail] = useState<string | null>(null), base = { k: "s" };
  useEffect(() => { void supabase()?.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null)); }, []);
  return (
    <>
      <Hero title="Settings" />
      <section className="band"><div className="in two">
        <div className="stack wide">
          <div className="stack"><h2>You</h2><Field doc="meta" name="name" base={base} label="What should we call you?" placeholder="Your first name" maxLength={30} autoComplete="given-name" /><div><b className="sm">Your colours</b><Palettes /></div></div>
          {canSignIn && <Reminders signedIn={!!email} />}
          <InstallCard always />
        </div>
        <div className="stack wide">{canSignIn ? <Account email={email} /> : <div className="panel stack"><h2>Your plan</h2><p>It is saved on this device only. Copy a backup now and then.</p></div>}<Backup />
          <div className="stack"><h2>About</h2><p>Made by a Christian, for Christians who want a better year.</p><p>Questions, ideas or a problem? Email <a className="l" href={`mailto:${CONTACT_EMAIL}?subject=MyPlans`}>{CONTACT_EMAIL}</a></p><div className="row">{SUPPORT_URL && <a className="b" href={SUPPORT_URL} target="_blank" rel="noopener">Buy me a coffee</a>}<Link className="l" href="/privacy">Privacy</Link></div></div></div>
      </div></section>
    </>
  );
}

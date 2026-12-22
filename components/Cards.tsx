"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SUPPORT_URL } from "@/lib/constants";
import { install, isAndroid, isInstalled, isIOS, useInstall } from "@/lib/install";
import { checkIns, meta } from "@/lib/plan";
import { say, useStore } from "@/lib/store";

/** Offers the home screen icon in Settings, in the way each phone allows. The first offer is the setup popup on Today. */
export function InstallCard() {
  const ask = useInstall((s) => s.ask), done = useInstall((s) => s.done), [mode, setMode] = useState<"" | "ios" | "android" | "other">("");
  useEffect(() => { if (!isInstalled()) setMode(isIOS() ? "ios" : isAndroid() ? "android" : "other"); }, []);
  if (!mode || done || (mode === "other" && !ask)) return null;
  return (
    <div className="panel note">
      <div><h3>Put MyPlans on your home screen</h3><p>{mode === "ios" ? "In Safari, tap the Share button, then “Add to Home Screen”. Open it from there and sign in once more." : ask ? "It opens like any other app, even with bad network." : "Tap the browser menu ⋮, then “Install app” or “Add to Home screen”."}</p></div>
      {ask && <div className="row"><button type="button" className="b" onClick={async () => { if (await install()) say("MyPlans is on your home screen"); }}>Add it</button></div>}
    </div>
  );
}

/** Asks once, after seven days of use. It is never in the way of anything. */
export function SupportCard() {
  const path = usePathname(), patch = useStore((s) => s.patch);
  const due = useStore((s) => !meta(s.docs).asked && checkIns(s.docs).length >= 7);
  if (!SUPPORT_URL || !due || path !== "/today") return null;
  const done = () => patch("meta", { asked: true }, { k: "s" });
  return (
    <section className="band flat"><div className="in panel note">
      <div><h3>Seven days in. Well done.</h3><p>MyPlans is free for everyone. If it is helping you, you can buy me a coffee.</p></div>
      <div className="row"><a className="b" href={SUPPORT_URL} target="_blank" rel="noopener" onClick={done}>Buy me a coffee</a><button type="button" className="b q" onClick={done}>Maybe later</button></div>
    </div></section>
  );
}

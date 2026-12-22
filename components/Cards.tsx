"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SUPPORT_URL } from "@/lib/constants";
import { checkIns, meta } from "@/lib/plan";
import { useStore } from "@/lib/store";

interface InstallEvent extends Event { prompt: () => Promise<void> }
const installed = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const hidden = () => { try { return localStorage.getItem("myplans:install") === "no"; } catch { return false; } };

/** Offers the home screen icon, in the way each phone allows. */
export function InstallCard({ always = false }: { always?: boolean }) {
  const path = usePathname(), [ask, setAsk] = useState<InstallEvent | null>(null), [mode, setMode] = useState<"" | "button" | "ios">("");
  useEffect(() => {
    if (installed() || (!always && hidden())) return;
    if (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) setMode("ios");
    const on = (e: Event) => { e.preventDefault(); setAsk(e as InstallEvent); setMode("button"); };
    addEventListener("beforeinstallprompt", on);
    return () => removeEventListener("beforeinstallprompt", on);
  }, [always]);
  if (!mode || (!always && path !== "/today")) return null;
  const close = () => { try { localStorage.setItem("myplans:install", "no"); } catch { /* storage is off */ } setMode(""); };
  return (
    <section className={always ? undefined : "band flat"}><div className="in panel note">
      <div><h3>Put MyPlans on your home screen</h3><p>{mode === "ios" ? "In Safari, tap the Share button, then “Add to Home Screen”. It opens like any other app." : "It opens like any other app, even with bad network."}</p></div>
      <div className="row">{mode === "button" && <button type="button" className="b" onClick={async () => { await ask?.prompt(); close(); }}>Add it</button>}{!always && <button type="button" className="b q" onClick={close}>Not now</button>}</div>
    </div></section>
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

"use client";
import Link from "next/link";
import { CONTACT_EMAIL, PALETTES } from "@/lib/constants";
import { meta } from "@/lib/plan";
import { useStore } from "@/lib/store";

export function Palettes() {
  const pal = useStore((s) => meta(s.docs).pal ?? ""), patch = useStore((s) => s.patch);
  return <div className="cc">{PALETTES.map((p) => <button type="button" key={p.id} aria-label={p.name} title={p.name} aria-pressed={pal === p.id} style={{ background: `linear-gradient(90deg,${p.a} 50%,${p.b} 50%)` }} onClick={() => patch("meta", { pal: p.id }, { k: "s" })} />)}</div>;
}

export function Footer() {
  return (
    <footer className="band flat"><div className="in foot">
      <div className="row"><Link className="l" href="/review">Three-month review</Link><Link className="l" href="/guide">How it works</Link><Link className="l" href="/settings">Settings</Link><a className="l" href={`mailto:${CONTACT_EMAIL}?subject=MyPlans`}>Contact</a></div>
      <div className="row"><b className="sm">Your colours</b><Palettes /></div>
    </div></footer>
  );
}

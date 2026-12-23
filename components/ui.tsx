"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { FEEL } from "@/lib/constants";
import { useStore } from "@/lib/store";

/** A text box tied to one line of one saved document. */
export function Field({ doc, name, label, base, area, id = `${doc}-${name}`, className, ...rest }: {
  doc: string; name: string; label: ReactNode; base?: object; area?: boolean; id?: string; className?: string;
  type?: string; placeholder?: string; min?: string; max?: string; maxLength?: number; inputMode?: "decimal"; step?: string; list?: string; autoComplete?: string;
}) {
  const value = useStore((s) => (s.docs[doc] as unknown as Record<string, string> | undefined)?.[name] ?? "");
  const patch = useStore((s) => s.patch);
  const props = { id, value, onChange: (e: { target: { value: string } }) => patch(doc, { [name]: e.target.value }, base), ...rest };
  return <label htmlFor={id} className={className}>{label}{area ? <textarea {...props} /> : <input {...props} />}</label>;
}

export function Check({ on, label, onClick }: { on: boolean; label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  return <button type="button" className="ck" aria-pressed={on} aria-label={label} onClick={onClick} />;
}

export function Seg<T extends string | number>({ options, value, onPick, label }: { options: readonly (readonly [T, string])[]; value?: T | null; onPick: (v: T) => void; label: string }) {
  return <div className="seg" role="group" aria-label={label}>{options.map(([v, text]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>)}</div>;
}

export function Face({ feel }: { feel: number }) {
  const f = FEEL[feel];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="face" style={{ background: f.color }}>
      <g fill="none" stroke="#3b1025" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={f.mouth} fill={feel ? "none" : "#3b1025"} />
        {feel === 3 ? <path d="M19 27h8M37 27h8" /> : <path d="M23 25v2M41 25v2" strokeWidth="5.5" />}
      </g>
    </svg>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="dl stack"><h2>{title}</h2>{children}</div>
    </dialog>
  );
}

export function Hero({ title, text, children, aside }: { title: ReactNode; text?: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return <section className="hero"><div className="band"><div className="in"><div className="hd"><div><h1>{title}</h1>{text && <p>{text}</p>}</div>{aside}</div>{children}</div></div></section>;
}

/** Line icons used across the planner, drawn on a 24px grid. */
export const ICONS = {
  sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  goal: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M12 12h.01",
  habit: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  journal: "M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2zM5 20a2 2 0 0 0 2 2h12v-4M9 7h6",
  more: "M4 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M10.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M17 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01",
  list: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  steps: "M4 19h4v-5h4v-5h4V4h4",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  cloud: "M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 2 3.5 3.5 0 0 1-.5 7zM12 11v5M9.5 13.5 12 11l2.5 2.5",
  flame: "M12 22c4 0 7-2.7 7-6.6 0-3.1-2-5.6-3.5-7.1-.4 1.8-1.4 3-2.7 3.4.4-3.4-1-6.4-3.8-8.7.2 3.2-1.6 5.3-3 7A7.7 7.7 0 0 0 5 15.4C5 19.3 8 22 12 22z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  week: "M5 13l4 4L19 7",
  star: "M12 4l2.4 5 5.6.7-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.7z",
  posts: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  review: "M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2",
  guide: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01",
  settings: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  privacy: "M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z",
  contact: "M4 6h16v12H4zM4 7l8 6 8-6",
  admin: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  chev: "M9 6l6 6-6 6",
} as const;
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, className }: { name: IconName; className?: string }) =>
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;

export type Tone = "rose" | "amber" | "blue" | "green" | "violet";
/** The top of a card: a coloured icon, the title, an optional line under it, and an optional action on the right. */
export function CardHead({ icon, tone, title, sub, action }: { icon: IconName; tone: Tone; title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return <div className="ch"><span className="ci" data-tone={tone}><Icon name={icon} /></span><div className="ct"><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</div>;
}

/** A small celebration from the thing that was tapped. */
export function burst(el: Element | null) {
  if (!el || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const b = el.getBoundingClientRect();
  for (let i = 0; i < 26; i++) {
    const e = document.createElement("i"), a = Math.random() * 6.3, r = 70 + Math.random() * 130, x = Math.cos(a) * r, y = Math.sin(a) * r;
    e.className = "bit";
    e.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;background:${FEEL[i % 5].color}`;
    document.body.append(e);
    e.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px,${y - 60}px)`, opacity: 1, offset: 0.6 }, { transform: `translate(${x * 1.15}px,${y + 90}px)`, opacity: 0 }],
      { duration: 1000 + Math.random() * 400, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => e.remove();
  }
}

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

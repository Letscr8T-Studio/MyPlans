"use client";
import { useState, type ReactNode } from "react";
import { fmt } from "./data";

/** A round top for the y-axis: 7 becomes 8, 43 becomes 50. */
const nice = (n: number) => { if (n <= 4) return Math.max(1, Math.ceil(n)); const p = 10 ** Math.floor(Math.log10(n)), f = n / p; return (f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };

/** A small trend line for a number tile: grey, with today in the accent. */
export function Spark({ values }: { values: number[] }) {
  const w = 112, h = 30, top = Math.max(1, ...values), step = w / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, h - 3 - (v / top) * (h - 6)]);
  const last = pts.at(-1)!;
  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r="4" className="spark-now" />
    </svg>
  );
}

/** One number with what it means, how it moved, and its recent trend. */
export function Tile({ label, value, note, trend, tone }: { label: string; value: ReactNode; note?: ReactNode; trend?: number[]; tone?: "good" | "warn" }) {
  return (
    <div className="adm-tile" data-tone={tone}>
      <span className="adm-tile-l">{label}</span>
      <div className="adm-tile-m"><b className="adm-tile-v">{typeof value === "number" ? fmt(value) : value}</b>{trend && trend.length > 1 && <Spark values={trend} />}</div>
      {note && <span className="adm-tile-f">{note}</span>}
    </div>
  );
}

/** Columns over time, with a reading for whichever day is under the finger or pointer. */
export function Columns({ data, name, height = 200 }: { data: { key: string; label: string; value: number }[]; name: string; height?: number }) {
  const [hi, setHi] = useState<number | null>(null), top = nice(Math.max(...data.map((d) => d.value), 1));
  const ticks = [top, top / 2, 0], at = hi ?? null;
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); setHi((i) => Math.min(data.length - 1, Math.max(0, (i ?? data.length) + (e.key === "ArrowLeft" ? -1 : 1))));
  };
  return (
    <div className="adm-cols" style={{ "--h": `${height}px` } as React.CSSProperties}>
      <div className="adm-cols-y" aria-hidden="true">{ticks.map((t) => <span key={t}>{fmt(Math.round(t))}</span>)}</div>
      <div className="adm-cols-plot" tabIndex={0} role="img" aria-label={`${name}, last ${data.length} days. Use the arrow keys to read each day.`}
        onPointerLeave={() => setHi(null)} onKeyDown={move} onFocus={() => setHi((i) => i ?? data.length - 1)} onBlur={() => setHi(null)}>
        {ticks.map((t) => <i key={t} className="adm-cols-grid" style={{ bottom: `${(t / top) * 100}%` }} />)}
        {data.map((d, i) => (
          <div key={d.key} className="adm-col" data-hi={at === i || undefined} onPointerEnter={() => setHi(i)} onPointerDown={() => setHi(i)}>
            {d.value > 0 && <i style={{ height: `${(d.value / top) * 100}%` }} />}
          </div>))}
        {at != null && <div className="adm-tip" style={{ left: `${((at + 0.5) / data.length) * 100}%` }} role="status"><b>{fmt(data[at].value)}</b><span>{data[at].label}</span></div>}
      </div>
      <div className="adm-cols-x" aria-hidden="true"><span>{data[0].label}</span><span>{data[Math.floor(data.length / 2)].label}</span><span>{data.at(-1)!.label}</span></div>
      <table className="vh"><caption>{name}</caption><tbody>{data.map((d) => <tr key={d.key}><th scope="row">{d.label}</th><td>{d.value}</td></tr>)}</tbody></table>
    </div>
  );
}

/** Labelled horizontal bars in one colour: the label says what it is, the length says how much. */
export function Bars({ rows, of }: { rows: { label: string; value: number; note?: string }[]; of?: number }) {
  const top = of ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="adm-bars">{rows.map((r) => (
      <div className="adm-bar" key={r.label}>
        <div className="adm-bar-t"><span>{r.label}</span><span><b>{fmt(r.value)}</b>{r.note && <small>{r.note}</small>}</span></div>
        <div className="adm-bar-track"><i style={{ width: `${Math.min(100, (r.value / top) * 100)}%` }} /></div>
      </div>))}
    </div>
  );
}

/** How full something is. The colour turns as it nears the limit. */
export function Meter({ value, max, label, note }: { value: number; max: number; label: string; note: string }) {
  const f = Math.min(1, value / max), level = f >= 0.8 ? "bad" : f >= 0.6 ? "warn" : "ok";
  return (
    <div className="adm-meter" data-level={level}>
      <div className="adm-bar-t"><span>{label}</span><span><b>{Math.round(f * 100)}%</b></span></div>
      <div className="adm-meter-track" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}><i style={{ width: `${Math.max(f * 100, 1)}%` }} /></div>
      <p className="adm-sub">{note}</p>
    </div>
  );
}

/** A small coloured label that always says its state in words. */
export function Chip({ kind, children }: { kind: string; children: ReactNode }) { return <span className="adm-chip" data-k={kind}>{children}</span>; }

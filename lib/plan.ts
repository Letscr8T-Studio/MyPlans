import { START, at, DAY, partOf, thisPart, today, dayOfYear, iso } from "./dates";
import type { Day, Docs, Kind, Meta, Post, Project, Vision } from "./types";

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const num = (v?: string) => (v == null || v === "" || isNaN(+v) ? null : +v);
export const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 1 });
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const of = <T,>(docs: Docs, k: Kind) => Object.values(docs).filter((d) => d.k === k && !d.del) as unknown as T[];
export const hasPlan = (docs: Docs) => Object.values(docs).some((d) => !d.del);
export const projects = (docs: Docs) => of<Project>(docs, "p").sort((a, b) => a.o - b.o);
export const posts = (docs: Docs) => of<Post>(docs, "c").sort((a, b) => ((a.d || "z") < (b.d || "z") ? -1 : 1));
export const meta = (docs: Docs) => (docs.meta ?? { id: "meta", k: "s" }) as Meta;
export const vision = (docs: Docs) => (docs.vision ?? { id: "vision", k: "s" }) as Vision;

/* days */
export const dayId = (t: number) => "d" + iso(t);
export const dayAt = (docs: Docs, t: number) => { const d = docs[dayId(t)]; return (d && !d.del ? d : { id: dayId(t), k: "d" }) as Day; };
export const checkIns = (docs: Docs) => of<Day>(docs, "d").filter((d) => d.feel != null || d.good).sort((a, b) => (a.id < b.id ? -1 : 1));
export const daysInARow = (docs: Docs) => {
  let t = today(), n = 0;
  if (dayAt(docs, t).feel == null) t -= DAY;
  while (dayAt(docs, t).feel != null) { n++; t -= DAY; }
  return n;
};

/* projects */
export const weekly = (p: Project) => p.tasks.filter((t) => t.n > 0);
export const oneOffs = (p: Project) => p.tasks.filter((t) => !t.n);
export const doneCount = (p: Project, week: number, task: string) => p.log?.[week]?.[task] ?? 0;
export const partGoal = (p: Project, q: number) => (p[`g${q}` as "g0"] ?? "").trim();
export const current = (p: Project) => num(p.now) ?? num(p.from) ?? 0;
export const score = (list: Project[], week: number) => {
  let a = 0, b = 0;
  for (const p of list) if (p.q[partOf(week)] !== "p") for (const t of weekly(p)) { a += Math.min(t.n, doneCount(p, week, t.id)); b += t.n; }
  return b ? a / b : null;
};
export const progress = (p: Project) => {
  const from = num(p.from) ?? 0, to = num(p.to);
  return to == null || to === from ? null : Math.max(0, Math.min(1, (current(p) - from) / (to - from)));
};
export const pace = (p: Project) => {
  const to = num(p.to), n = current(p);
  if (to == null || n === to || !p.by) return "";
  const months = (at(p.by) - Math.max(today(), START)) / DAY / 30.4;
  return months <= 0 ? "The date has passed." : `About ${fmt(Math.ceil((Math.abs(to - n) / Math.max(1, months)) * 10) / 10)} a month from here.`;
};
export const nextDate = (p: Project) => p.ms.filter((m) => !m.done && m.d).sort((a, b) => (a.d < b.d ? -1 : 1))[0];
export const isSolid = (p: Project): [boolean, string][] => [
  [!!partGoal(p, thisPart()), "Says what you want by the end of these three months"],
  [num(p.to) != null, "Has a number to reach"],
  [weekly(p).length > 0, "Has at least one weekly step"],
  [!!(p.if && p.then), "Has a plan for what will get in the way"],
];
export const newProject = (name: string, role: Project["q"][0], order: number): Project => {
  const now = thisPart();
  return { id: uid(), k: "p", name, o: order, q: [0, 1, 2, 3].map((i) => (i < now ? "p" : i === now ? role : role === "f" ? "s" : role)), by: "2027-12-31", tasks: [], ms: [], log: {} };
};

export const untilText = () => {
  const n = dayOfYear();
  return n < 1 ? `${plural(1 - n, "day")} until it begins.` : n > 365 ? "All 365 days are in." : `Day ${n} of 365.`;
};

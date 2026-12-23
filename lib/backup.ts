import { PART, PART_END } from "./dates";
import { ROLE, often } from "./constants";
import { meta, num, oneOffs, partGoal, projects, weekly } from "./plan";
import type { Doc, Docs } from "./types";

export const pack = (docs: Docs) => JSON.stringify({ planner: "2027", v: 1, docs: Object.values(docs).filter((d) => !d.del) });

/** Reads a backup from here or from the first version of the planner. Returns null if it isn't one. */
export function unpack(text: string): Doc[] | null {
  try {
    const { docs } = JSON.parse(text) as { docs: Doc[] };
    const good = Array.isArray(docs) && docs.length > 0 && docs.every((d) =>
      d && typeof d.id === "string" && /^[\w-]{1,40}$/.test(d.id) && ["p", "d", "c", "w", "q", "s", "h"].includes(d.k) && (d.k !== "p" || (Array.isArray(d.q) && d.q.length === 4)));
    if (!good) return null;
    return docs.map((d) => (d.k === "p" ? { ...d, name: String(d.name ?? "Project"), o: Number(d.o) || 0, tasks: Array.isArray(d.tasks) ? d.tasks : [], ms: Array.isArray(d.ms) ? d.ms : [], log: d.log ?? {} } : d));
  } catch { return null; }
}

export const asText = (docs: Docs) => [
  meta(docs).title || "My 2027", meta(docs).why,
  ...projects(docs).map((p) => ["", p.name.toUpperCase(), p.q.map((r, i) => `${PART[i]}: ${ROLE[r]}`).join(", "),
    p.goal && `This year: ${p.goal}`, ...[0, 1, 2, 3].map((i) => partGoal(p, i) && `By ${PART_END[i]}: ${partGoal(p, i)}`),
    num(p.to) != null && `Number: ${p.now || p.from || 0} of ${p.to} ${p.unit ?? ""}`,
    ...weekly(p).map((t) => `- ${t.t} (${often(t.n).toLowerCase()})`), ...oneOffs(p).map((t) => `- ${t.t}${t.due ? ` by ${t.due}` : ""}${t.done ? " (done)" : ""}`),
    ...p.ms.map((m) => `* ${m.d} ${m.t}${m.done ? " (done)" : ""}`), p.if && p.then && `If ${p.if}, then I will ${p.then}`].filter(Boolean).join("\n")),
].filter(Boolean).join("\n");

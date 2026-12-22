import { say, useStore } from "@/lib/store";
import { projects } from "@/lib/plan";
import { PART } from "@/lib/dates";
import type { Project, Role } from "@/lib/types";

const patch = (id: string, change: object) => useStore.getState().patch(id, change);

/** Tapping the nth circle fills up to it. Tapping the last filled one empties it. */
export const tick = (p: Project, week: number, task: string, n: number) => {
  const had = p.log?.[week]?.[task] ?? 0;
  patch(p.id, { log: { ...p.log, [week]: { ...p.log?.[week], [task]: had >= n ? n - 1 : n } } });
};
export const setRole = (p: Project, part: number, role: Role) => {
  patch(p.id, { q: p.q.map((r, i) => (i === part ? role : r)) });
  const n = projects(useStore.getState().docs).filter((x) => x.q[part] === "f").length;
  if (role === "f" && n > 3) say(`That makes ${n} main projects for ${PART[part]}. Three is easier to finish.`);
};
export const toggleTask = (p: Project, id: string, week: number) => patch(p.id, { tasks: p.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, dw: week } : t)) });
export const toggleDate = (p: Project, id: string) => patch(p.id, { ms: p.ms.map((m) => (m.id === id ? { ...m, done: !m.done } : m)) });

/** Takes one thing out of a list and offers to put it back in the same place. */
export const removeItem = (p: Project, list: "tasks" | "ms", id: string) => {
  const items: { id: string; t: string }[] = p[list], i = items.findIndex((x) => x.id === id), gone = items[i];
  patch(p.id, { [list]: items.filter((x) => x.id !== id) });
  say(`Removed: ${gone.t}`, () => {
    const now = useStore.getState().docs[p.id] as Project, back: { id: string }[] = [...now[list]];
    back.splice(i, 0, gone);
    patch(p.id, { [list]: back });
  });
};
export const move = (p: Project, by: number) => {
  const list = projects(useStore.getState().docs), i = list.findIndex((x) => x.id === p.id), j = i + by;
  if (j < 0 || j >= list.length) return say("Already at the end");
  [list[i], list[j]] = [list[j], list[i]];
  useStore.getState().put(...list.map((x, o) => ({ ...x, o })));
  say(`Now number ${j + 1} on the list`);
};

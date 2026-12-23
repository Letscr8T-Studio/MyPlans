import { expect, test, vi } from "vitest";
import { asText, pack, unpack } from "@/lib/backup";
import { adopt } from "@/lib/merge";
import { habitStreak, hasRealPlan, lookBack, newProject, planSummary, pace, progress, score } from "@/lib/plan";
import type { Docs } from "@/lib/types";
import { VERSES } from "@/lib/verses";

test("signing in keeps the account's words and adds the device's", () => {
  const account = { vision: { id: "vision", k: "s", word: "Finish", pray: "", u: 50 } } as unknown as Docs;
  const device = { vision: { id: "vision", k: "s", word: "Rest", pray: "Lord", u: 90 }, a: { ...newProject("Shop", "f", 0), id: "a", u: 90 }, gone: { id: "gone", k: "c", del: 1, u: 1 } } as unknown as Docs;
  const out = adopt(account, device, 100);
  expect(out).toHaveLength(2);
  expect(out[0]).toMatchObject({ word: "Finish", pray: "Lord", u: 100 });
});
test("a backup comes back the same, and junk is refused", () => {
  const p = { ...newProject("Shop", "f", 0), g0: "10 customers" }, docs = { [p.id]: p } as Docs;
  expect(unpack(pack(docs))).toEqual([p]);
  expect(asText(docs)).toContain("By 31 March: 10 customers");
  for (const bad of ["", "nope", "{}", '{"docs":[]}', '{"docs":[{"id":"../x","k":"p"}]}', '{"docs":[{"id":"x","k":"zz"}]}']) expect(unpack(bad)).toBeNull();
});
test("sums", () => {
  const p = { ...newProject("Shop", "f", 0), from: "10", now: "15", to: "20", tasks: [{ id: "t", t: "Call", s: "", n: 4 }], log: { 0: { t: 2 } } };
  expect(progress(p)).toBe(0.5); expect(score([p], 0)).toBe(0.5); expect(pace({ ...p, unit: "shops" })).toMatch(/shops a month to reach it by 31 December/);
  expect(progress({ ...p, to: "" })).toBeNull();
});
test("habits keep a run of days, and a backup keeps them", () => {
  const DAY = 864e5, now = Date.UTC(2027, 2, 10), id = (t: number) => "d" + new Date(t).toISOString().slice(0, 10);
  vi.useFakeTimers(); vi.setSystemTime(now + 12 * 36e5);
  const h = { id: "h-a", k: "h", name: "Walk", o: 1 }, docs = { [h.id]: h } as unknown as Docs;
  for (const back of [1, 2, 3]) docs[id(now - back * DAY)] = { id: id(now - back * DAY), k: "d", hb: ["h-a"] } as never;
  expect(habitStreak(docs, "h-a")).toBe(3); // today not ticked yet, the run up to yesterday stands
  docs[id(now)] = { id: id(now), k: "d", hb: ["h-a"] } as never;
  expect(habitStreak(docs, "h-a")).toBe(4);
  expect(unpack(pack(docs))).toHaveLength(5);
  vi.useRealTimers();
});
test("everything counts from 1 January 2027, not the December practice days", () => {
  const DAY = 864e5, jan2 = Date.UTC(2027, 0, 2), id = (t: number) => "d" + new Date(t).toISOString().slice(0, 10);
  vi.useFakeTimers(); vi.setSystemTime(jan2 + 12 * 36e5);
  const docs = {} as Docs;
  for (const back of [0, 1, 2, 3]) docs[id(jan2 - back * DAY)] = { id: id(jan2 - back * DAY), k: "d", hb: ["h-a"], feel: 1, good: "x" } as never;
  expect(habitStreak(docs, "h-a")).toBe(2); // 1 and 2 January only
  expect(planSummary(docs).checkIns).toBe(2);
  expect(lookBack(docs, Date.UTC(2027, 0, 5))).toBeNull();
  vi.useRealTimers();
});
test("the month look-back counts last month only", () => {
  const docs = { dx: { id: "d2027-02-03", k: "d", feel: 4, good: "Rain", hb: ["h-a", "h-b"] }, dy: { id: "d2027-02-04", k: "d", feel: 4 }, dz: { id: "d2027-03-01", k: "d", feel: 0 } } as unknown as Docs;
  const m = lookBack(docs, Date.UTC(2027, 2, 5));
  expect(m).toMatchObject({ key: "2027-02", days: 28, checked: 2, grateful: 1, habitTicks: 2 });
  expect(m?.feels[4]).toBe(2);
  expect(lookBack(docs, Date.UTC(2027, 4, 5))).toBeNull();
});
test("a colour choice alone isn't a plan worth asking about", () => {
  expect(hasRealPlan({ meta: { id: "meta", k: "s", pal: "ocean" } } as unknown as Docs)).toBe(false);
  expect(hasRealPlan({ meta: { id: "meta", k: "s", title: "My 2027" } } as unknown as Docs)).toBe(true);
  const p = newProject("Shop", "f", 0);
  expect(hasRealPlan({ [p.id]: { ...p, del: 1 } } as Docs)).toBe(false);
  expect(planSummary({ [p.id]: { ...p, u: 5 }, d2027: { id: "d2027-01-02", k: "d", feel: 1, u: 9 } } as unknown as Docs)).toMatchObject({ title: "My 2027", projects: 1, checkIns: 1, last: 9 });
});
test("there is a scripture for every week", () => expect(VERSES).toHaveLength(52));

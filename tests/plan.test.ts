import { expect, test } from "vitest";
import { asText, pack, unpack } from "@/lib/backup";
import { adopt } from "@/lib/merge";
import { newProject, pace, progress, score } from "@/lib/plan";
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
  expect(progress(p)).toBe(0.5); expect(score([p], 0)).toBe(0.5); expect(pace(p)).toMatch(/a month from here/);
  expect(progress({ ...p, to: "" })).toBeNull();
});
test("there is a scripture for every week", () => expect(VERSES).toHaveLength(52));

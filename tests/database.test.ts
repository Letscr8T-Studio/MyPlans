import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, expect, test } from "vitest";

const A = "00000000-0000-0000-0000-00000000000a", B = "00000000-0000-0000-0000-00000000000b";
let db: PGlite;
/** Run as a signed-in person, the way Supabase does. */
const as = async (who: string | null, sql: string, args: unknown[] = []) => db.transaction(async (t) => {
  await t.query("select set_config('request.uid', $1, true)", [who ?? ""]);
  await t.exec(`set local role ${who ? "authenticated" : "anon"}`);
  return (await t.query<Record<string, unknown>>(sql, args)).rows;
});
const save = (who: string | null, ...docs: object[]) => as(who, "select save_docs($1::jsonb)", [JSON.stringify(docs)]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
    grant usage on schema auth, public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text, created_at timestamptz default now(), last_sign_in_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    insert into auth.users values ('${A}', 'a@x.com', now() - interval '10 days'), ('${B}', 'b@x.com', now());`);
  const sql = readFileSync("supabase/schema.sql", "utf8");
  await db.exec(sql);
  await db.exec(sql); // running it twice must be safe
}, 60000);

test("people only see their own plan", async () => {
  await save(A, { id: "p1", k: "p", u: 5, name: "Mine" });
  expect(await as(A, "select * from plan_docs")).toHaveLength(1);
  expect(await as(B, "select * from plan_docs")).toHaveLength(0);
  await expect(as(null, "select * from plan_docs")).rejects.toThrow(/permission denied/);
  await expect(save(null, { id: "x", u: 1 })).rejects.toThrow(/permission denied/);
  await expect(as(B, `insert into plan_docs (user_id, id, data, u) values ('${A}', 'p2', '{}', 1)`)).rejects.toThrow(/row-level security/);
  await as(B, "update plan_docs set data = '{}'"); await as(B, "delete from plan_docs");
  expect((await as(A, "select data->>'name' n from plan_docs"))[0].n).toBe("Mine");
});

test("an older copy never replaces a newer one", async () => {
  await save(A, { id: "p1", k: "p", u: 4, name: "Old" });
  expect((await as(A, "select data->>'name' n from plan_docs"))[0].n).toBe("Mine");
  await save(A, { id: "p1", k: "p", u: 6, name: "New" });
  expect((await as(A, "select data->>'name' n from plan_docs"))[0].n).toBe("New");
});

test("bad saves are refused", async () => {
  await expect(save(A, { id: "../x", u: 1 })).rejects.toThrow();
  await expect(save(A, ...Array.from({ length: 201 }, (_, i) => ({ id: "n" + i, u: 1 })))).rejects.toThrow(/Bad batch/);
});

test("the numbers page is for admins only and holds no plan text", async () => {
  await as(A, "select touch()"); await as(A, "select touch()"); await as(B, "select touch()");
  expect((await as(A, "select stats() s"))[0].s).toBeNull();
  await db.exec(`insert into admins values ('${A}')`);
  const s = (await as(A, "select stats() s"))[0].s as Record<string, unknown>;
  expect(s).toMatchObject({ people: 2, joined_week: 1, today: 2, week: 2, could_return: 1, returned: 1 });
  expect(s.days).toHaveLength(30);
  await expect(as(B, "select * from admins")).rejects.toThrow(/permission denied/);
  await expect(as(B, "select * from visits")).rejects.toThrow(/permission denied/);
  await expect(as(B, "select * from job_runs")).rejects.toThrow(/permission denied/);
});

test("the owner's dashboard counts use and lists people, but shows no words", async () => {
  const day = (await db.query<{ d: string }>("select to_char(now() at time zone 'Africa/Lagos', 'YYYY-MM-DD') d")).rows[0].d;
  await save(B, { id: "meta", k: "s", u: 1, title: "B's 2027", soc: true }, { id: "d" + day, k: "d", u: 1, feel: 0, good: "My secret", hb: ["h-1", "h-2"] }, { id: "h-1", k: "h", u: 1, name: "Pray" }, { id: "h-2", k: "h", u: 1, name: "Gone", del: 1 });
  expect((await as(B, "select is_admin() a"))[0].a).toBe(false);
  expect(await as(B, "select * from admin_people()")).toHaveLength(0);
  expect((await as(A, "select is_admin() a"))[0].a).toBe(true);
  const s = (await as(A, "select stats() s"))[0].s as Record<string, unknown>;
  expect(s).toMatchObject({ set_up: 1, checked_today: 1, checked_ever: 1, habit_ticks_week: 2, uses: { habits: 1, gratitude: 1, socials: 1 } });
  expect((s.feels_week as number[])[0]).toBe(1);
  expect(JSON.stringify(s)).not.toContain("secret");
  const people = await as(A, "select * from admin_people()");
  expect(people).toHaveLength(2);
  expect(people.find((p) => p.email === "b@x.com")).toMatchObject({ check_ins: 1, checks_week: 1, habits: 1, days_opened: 1, posts: 0, reminder_hour: null });
  expect(s.owners).toEqual(["a@x.com"]);
  expect(JSON.stringify(people)).not.toContain("secret");
});

test("reminders go once, at the right hour, and not after a check-in", async () => {
  const hour = (await db.query<{ h: number }>("select extract(hour from now() at time zone 'Africa/Lagos')::int h")).rows[0].h;
  const add = (who: string, h: number, e: string) => as(who, "insert into push_subs (endpoint, p256dh, auth, hour, tz) values ($1, 'k', 'a', $2, 'Africa/Lagos')", [e, h]);
  await add(A, hour, "https://fcm.googleapis.com/fcm/send/a"); await add(B, (hour + 1) % 24, "https://web.push.apple.com/b");
  await expect(add(B, 1, "https://evil.example/x")).rejects.toThrow(/check constraint/);
  await expect(add(B, 1, "https://evilgoogleapis.com/x")).rejects.toThrow(/check constraint/);
  await expect(as(A, "select * from due_reminders()")).rejects.toThrow(/permission denied/);
  const due = async () => (await db.query("select * from due_reminders()")).rows;
  expect(await due()).toHaveLength(1); expect(await due()).toHaveLength(0);
  expect((await db.query("select due from job_runs where name = 'reminders'")).rows).toEqual([{ due: 0 }]);
  await db.exec("update push_subs set last_sent = null");
  const day = (await db.query<{ d: string }>("select to_char(now() at time zone 'Africa/Lagos', 'YYYY-MM-DD') d")).rows[0].d;
  await save(A, { id: "d" + day, k: "d", u: 1, feel: 1 });
  expect(await due()).toHaveLength(0);
});

test("deleting an account removes everything", async () => {
  await as(B, "select touch()"); await save(B, { id: "z", u: 1 }); await as(B, "select delete_my_account()");
  const left = await db.query(`select 1 from plan_docs where user_id = '${B}' union all select 1 from visits where user_id = '${B}' union all select 1 from push_subs where user_id = '${B}' union all select 1 from auth.users where id = '${B}'`);
  expect(left.rows).toHaveLength(0);
  expect((await db.query("select 1 from auth.users")).rows).toHaveLength(1);
});

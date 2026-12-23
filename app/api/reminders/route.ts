import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import * as webpush from "web-push";

export const maxDuration = 60;
interface Sub { user_id: string; endpoint: string; p256dh: string; auth: string }
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** Called once an hour by the database (supabase/reminders.sql). */
export async function POST(req: Request) {
  const { CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, VAPID_PRIVATE_KEY, VAPID_CONTACT, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_VAPID_PUBLIC_KEY } = process.env;
  if (!CRON_SECRET || !same(req.headers.get("authorization") ?? "", `Bearer ${CRON_SECRET}`)) return Response.json({ error: "Not allowed" }, { status: 401 });
  if (!SUPABASE_SERVICE_ROLE_KEY || !VAPID_PRIVATE_KEY || !NEXT_PUBLIC_SUPABASE_URL || !NEXT_PUBLIC_VAPID_PUBLIC_KEY) return Response.json({ error: "Reminders are not set up" }, { status: 503 });

  const db = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  webpush.setVapidDetails(VAPID_CONTACT || "mailto:hello@example.com", NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  const { data, error } = await db.rpc("due_reminders");
  if (error) return Response.json({ error: "Could not read reminders" }, { status: 500 });

  const body = JSON.stringify({ title: "How was today?", body: "Tap to check in and tick your habits. It takes a minute.", url: "/today" });
  const subs = data as Sub[], gone: Sub[] = [];
  let sent = 0;
  for (let i = 0; i < subs.length; i += 50) {
    await Promise.all(subs.slice(i, i + 50).map(async (s) => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 14400 }); sent++; }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) gone.push(s); }
    }));
  }
  for (const s of gone) await db.from("push_subs").delete().eq("user_id", s.user_id).eq("endpoint", s.endpoint);
  return Response.json({ sent, removed: gone.length });
}

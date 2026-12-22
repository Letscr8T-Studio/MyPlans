import { supabase } from "./supabase";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
export const canRemind = () => !!KEY && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const bytes = (s: string) => Uint8Array.from(atob((s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const subscription = async () => (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() ?? null;

/** The hour reminders are set for on this phone, or null when they are off. */
export async function reminderHour(): Promise<number | null> {
  const sub = canRemind() ? await subscription() : null;
  if (!sub) return null;
  const { data } = await supabase()!.from("push_subs").select("hour").eq("endpoint", sub.endpoint).maybeSingle();
  return data?.hour ?? null;
}
export async function setReminders(hour: number): Promise<"ok" | "blocked" | "failed"> {
  if ((await Notification.requestPermission()) !== "granted") return "blocked";
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(KEY) }));
    const { keys } = sub.toJSON();
    const { error } = await supabase()!.from("push_subs").upsert({ endpoint: sub.endpoint, p256dh: keys!.p256dh, auth: keys!.auth, hour, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos" }, { onConflict: "user_id,endpoint" });
    return error ? "failed" : "ok";
  } catch { return "failed"; }
}
export async function stopReminders() {
  const sub = canRemind() ? await subscription() : null;
  if (!sub) return;
  await supabase()!.from("push_subs").delete().eq("endpoint", sub.endpoint);
  await sub.unsubscribe();
}

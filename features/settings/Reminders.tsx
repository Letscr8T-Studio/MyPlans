"use client";
import { useEffect, useState } from "react";
import { canRemind, reminderHour, setReminders, stopReminders } from "@/lib/push";
import { say } from "@/lib/store";

const TIMES = [[7, "7 am"], [12, "12 noon"], [18, "6 pm"], [20, "8 pm"], [21, "9 pm"], [22, "10 pm"]] as const;

export function Reminders({ signedIn }: { signedIn: boolean }) {
  const [able, setAble] = useState(true), [hour, setHour] = useState<number | null>(null), [busy, setBusy] = useState(false);
  useEffect(() => { setAble(canRemind()); if (signedIn) void reminderHour().then(setHour).catch(() => {}); }, [signedIn]);
  const pick = async (value: string) => {
    setBusy(true);
    if (!value) { await stopReminders().catch(() => {}); setHour(null); say("Reminders are off"); }
    else {
      const r = await setReminders(+value);
      if (r === "ok") { setHour(+value); say("Reminder set"); }
      else say(r === "blocked" ? "Your phone is blocking notifications for MyPlans. Allow them in its settings." : "That didn't work. Try again when you're online.");
    }
    setBusy(false);
  };
  return (
    <div className="stack"><h2>Daily reminder</h2>
      {!signedIn ? <p className="soft">Sign in first, then choose a time.</p> : !able ? <p className="soft">On iPhone, add MyPlans to your home screen first, then open it from there and come back here.</p>
        : <><label htmlFor="r-h">Remind me to colour in my day<select id="r-h" disabled={busy} value={hour ?? ""} onChange={(e) => pick(e.target.value)}><option value="">Don&apos;t remind me</option>{TIMES.map(([h, t]) => <option key={h} value={h}>{t}</option>)}</select></label><p className="soft sm">You won&apos;t get one on days you&apos;ve already checked in.</p></>}</div>
  );
}

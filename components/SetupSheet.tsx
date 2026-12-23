"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { install, isAndroid, isInstalled, isIOS, useInstall } from "@/lib/install";
import { canRemind, reminderHour, setReminders } from "@/lib/push";
import { say, useStore } from "@/lib/store";
import { canSignIn } from "@/lib/supabase";
import { Dialog } from "./ui";

const KEY = "myplans:setup", AGAIN = 3 * 864e5;
const TIMES = [[7, "7 am"], [12, "12 noon"], [18, "6 pm"], [20, "8 pm"], [21, "9 pm"], [22, "10 pm"]] as const;
const later = () => { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < AGAIN; } catch { return false; } };
const notNow = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage is off */ } };
/** The reminder time someone picked before saving their plan, so it's still chosen when they come back signed in. */
const WANT = "myplans:remind-at";
const wanted = () => { try { return Number(localStorage.getItem(WANT)) || 20; } catch { return 20; } };

/** iPhone's Share icon, so the steps match what people see in Safari. */
const ShareIcon = () => <svg className="shr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Share"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg>;

/**
 * After someone signs up, offers the two things that make MyPlans work best: the home screen icon and a daily reminder.
 * It comes back after three days if either is still left to do, and never once both are done.
 */
export function SetupSheet() {
  const path = usePathname(), owner = useStore((s) => s.owner), ask = useInstall((s) => s.ask), justInstalled = useInstall((s) => s.done);
  const [open, setOpen] = useState(false), [env, setEnv] = useState({ installed: false, ios: false, android: false, push: false });
  const [hour, setHour] = useState<number | null>(null), [time, setTime] = useState(wanted), [busy, setBusy] = useState(false), [needSave, setNeedSave] = useState(false);
  const local = owner === "local";

  useEffect(() => {
    if (!canSignIn || path !== "/today" || later()) return;
    const installed = isInstalled(), ios = isIOS();
    // Apple only allows notifications from the home screen app, never from a Safari tab.
    const e = { installed, ios, android: isAndroid(), push: canRemind() && (!ios || installed) };
    setEnv(e);
    let live = true;
    (e.push ? reminderHour() : Promise.resolve(null)).catch(() => null).then((h) => {
      if (!live) return;
      setHour(h);
      const needIcon = !e.installed && (e.ios || e.android), needReminder = h == null && (e.push || e.ios);
      if (needIcon || needReminder) setTimeout(() => live && setOpen(true), 900);
    });
    return () => { live = false; };
  }, [owner, path]);

  if (!open) return null;
  const installed = env.installed || justInstalled, close = () => { notNow(); setOpen(false); };
  const remind = async () => {
    // Reminders are kept with the account, so a plan saved only on this phone needs an email first.
    if (local) { try { localStorage.setItem(WANT, String(time)); } catch { /* storage is off */ } return setNeedSave(true); }
    setBusy(true);
    const r = await setReminders(time);
    setBusy(false);
    if (r === "ok") { setHour(time); say("Reminder set"); }
    else say(r === "blocked" ? "Notifications are blocked for MyPlans. Allow them in your phone's settings." : "That didn't work. Try again when you're online.");
  };
  const allDone = installed && hour != null;

  return (
    <Dialog title={allDone ? "You're all set" : "Get the most out of MyPlans"} onClose={close}>
      <ol className="setup">
        <li data-done={installed || undefined}>
          <span className="sn" aria-hidden="true">{installed ? "✓" : "1"}</span>
          <div><h3>Put it on your home screen</h3>
            {installed ? <p>Done. Open MyPlans from its icon, like any other app.</p>
              : env.ios ? <><p>It opens like a normal app, and it&apos;s needed for reminders on iPhone.</p>
                {local && <div className="note"><p><b>Save your plan first.</b> On iPhone the home screen app starts empty. Once your plan is saved to your email, sign in there and it all comes back.</p><Link className="b s" href="/signin" onClick={() => setOpen(false)}>Save my plan</Link></div>}
                <ol className="how"><li>In <b>Safari</b>, tap the Share button <ShareIcon /> at the bottom.</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open MyPlans from your home screen and sign in with the same email.</li></ol></>
              : ask ? <><p>It opens like a normal app, even with bad network.</p><button type="button" className="b" onClick={async () => { if (await install()) say("MyPlans is on your home screen"); }}>Add to home screen</button></>
              : <><p>It opens like a normal app, even with bad network.</p><ol className="how"><li>Tap the browser menu <b>⋮</b> at the top right.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol></>}
          </div>
        </li>
        <li data-done={hour != null || undefined}>
          <span className="sn" aria-hidden="true">{hour != null ? "✓" : "2"}</span>
          <div><h3>Get a daily reminder</h3>
            {hour != null ? <p>Done. We&apos;ll nudge you at {TIMES.find(([h]) => h === hour)?.[1] ?? `${hour}:00`} on days you haven&apos;t checked in.</p>
              : env.push ? <><p>A gentle nudge at the time you choose. Only on days you haven&apos;t checked in yet.</p>
                <div className="row"><label htmlFor="su-t" className="vh">Time</label><select id="su-t" value={time} onChange={(e) => setTime(+e.target.value)}>{TIMES.map(([h, t]) => <option key={h} value={h}>{t}</option>)}</select><button type="button" className="b" disabled={busy} onClick={remind}>{busy ? "Turning on" : "Turn on"}</button></div>
                {needSave && <div className="note" role="status"><p><b>First, save your plan with your email.</b> Reminders are linked to your account, so we know where to send them. It takes a minute, then come back here to turn them on.</p><Link className="b s" href="/signin" onClick={() => setOpen(false)}>Save my plan</Link></div>}</>
              : env.ios ? <p>On iPhone this works once MyPlans is on your home screen. Open it from there and we&apos;ll ask you again.</p>
              : <p>This browser can&apos;t show reminders. Open MyPlans in Chrome to turn them on.</p>}
          </div>
        </li>
      </ol>
      <div className="row"><button type="button" className={allDone ? "b" : "b q"} onClick={allDone ? () => { notNow(); setOpen(false); } : close}>{allDone ? "Done" : "Not now"}</button></div>
      {!allDone && <p className="soft sm">You can do both later in More → Settings.</p>}
    </Dialog>
  );
}

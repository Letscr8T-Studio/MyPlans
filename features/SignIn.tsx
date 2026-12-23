"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { hasPlan, hasRealPlan } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { canSignIn, supabase } from "@/lib/supabase";
import { enter } from "@/lib/sync";

/**
 * Where to go after signing in. Only known pages, so a link can't send people somewhere else.
 * The owner without a plan of their own goes to the dashboard, not the setup questions.
 */
async function after() {
  if (new URLSearchParams(location.search).get("next") === "/admin") return "/admin";
  const s = useStore.getState();
  if (s.owner !== "local" && !hasPlan(s.docs)) {
    const { data } = await supabase()!.rpc("is_admin").then((r) => r, () => ({ data: false }));
    if (data === true) return "/admin";
  }
  return "/today";
}

/** A code instead of a link: links open in the browser, not in the app on the home screen. */
export function SignIn() {
  const router = useRouter(), signedIn = useStore((s) => s.ready && s.owner !== "local" && s.save !== "signedout"), [email, setEmail] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const mine = useStore((s) => s.ready && s.owner === "local" && hasRealPlan(s.docs)), [failed, setFailed] = useState(false);
  useEffect(() => { if (signedIn) void after().then((to) => router.replace(to)); }, [signedIn, router]);
  const send = async (e?: React.FormEvent) => {
    e?.preventDefault(); setBusy(true); setError(""); setFailed(false);
    let error: { code?: string } | null = null;
    try { ({ error } = await supabase()!.auth.signInWithOtp({ email: email.trim() })); } catch { error = {}; }
    setBusy(false);
    if (error?.code === "email_address_invalid" || error?.code === "validation_failed") return setError("That email address doesn't look right. Check it and try again.");
    // Anything else (no network, too many codes, the daily email limit): the plan is safe, so say so and let them carry on.
    if (error) { setFailed(true); return setError(`We couldn't send your code. ${mine ? "Your plan is still on this phone." : "Nothing is lost."} Try again in an hour.`); }
    setSent(true);
  };
  const check = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    const db = supabase()!, { data, error } = await db.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    if (error || !data.user) { setBusy(false); return setError("That code didn't work. Check it, or ask for a new one."); }
    await enter(db, data.user.id);
    router.replace(await after());
  };
  if (!canSignIn) return <main className="sheet"><div className="card stack"><h1>Sign in</h1><p>Sign-in isn&apos;t set up yet. Your plan is saved on this device.</p><Link className="b" href="/today">Go to my plan</Link></div></main>;
  return (
    <main className="sheet"><div className="card stack">
      <Link className="l" href="/">MyPlans</Link>
      <h1>{sent ? "Check your email" : mine ? "Save your plan" : "Sign in"}</h1>
      {!sent ? <form className="stack" onSubmit={send}><p>{mine ? "Enter your email and we'll send you a short code. Your plan moves into your account, so it's safe and opens on any phone." : "Enter your email and we'll send you a short code. No password to remember. New here? This creates your account."}</p><label htmlFor="s-e">Email<input id="s-e" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><p className="late" role="alert">{error}</p>
        <div className="row"><button className="b" disabled={busy}>{busy ? "Sending" : "Email me a code"}</button>{mine && <Link className={failed ? "b q" : "l"} href="/today">{failed ? "Back to my plan" : "Not now"}</Link>}</div></form>
        : <form className="stack" onSubmit={check}><p className="break">Type the code we sent to <b>{email}</b>. It can take a minute, and it may be in spam.</p><label htmlFor="s-c">Code<input id="s-c" className="code" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={10} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /></label><p className="late" role="alert">{error}</p><button className="b" disabled={busy}>{busy ? "Checking" : "Sign in"}</button><div className="row"><button type="button" className="l" disabled={busy} onClick={() => send()}>Send a new code</button><button type="button" className="l" onClick={() => { setSent(false); setCode(""); setError(""); }}>Change email</button></div></form>}
    </div></main>
  );
}

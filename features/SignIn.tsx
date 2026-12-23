"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { canSignIn, supabase } from "@/lib/supabase";
import { enter } from "@/lib/sync";

/** Where to go after signing in. Only known pages, so a link can't send people somewhere else. */
const after = () => (new URLSearchParams(location.search).get("next") === "/admin" ? "/admin" : "/today");

/** A code instead of a link: links open in the browser, not in the app on the home screen. */
export function SignIn() {
  const router = useRouter(), signedIn = useStore((s) => s.ready && s.owner !== "local" && s.save !== "signedout"), [email, setEmail] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => { if (signedIn) router.replace(after()); }, [signedIn, router]);
  const send = async (e?: React.FormEvent) => {
    e?.preventDefault(); setBusy(true); setError("");
    const { error } = await supabase()!.auth.signInWithOtp({ email: email.trim() });
    setBusy(false);
    if (error) return setError(error.status === 429 ? "Too many codes. Wait a minute, then try again." : "We couldn't send the code. Check the email address and your network.");
    setSent(true);
  };
  const check = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    const db = supabase()!, { data, error } = await db.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    if (error || !data.user) { setBusy(false); return setError("That code didn't work. Check it, or ask for a new one."); }
    await enter(db, data.user.id);
    router.replace(after());
  };
  if (!canSignIn) return <main className="sheet"><div className="card stack"><h1>Sign in</h1><p>Sign-in isn&apos;t set up yet. Your plan is saved on this device.</p><Link className="b" href="/today">Go to my plan</Link></div></main>;
  return (
    <main className="sheet"><div className="card stack">
      <Link className="l" href="/">MyPlans</Link>
      <h1>{sent ? "Check your email" : "Start your year"}</h1>
      {!sent ? <form className="stack" onSubmit={send}><p>Enter your email and we&apos;ll send you a 6-digit code. No password to remember. New here? This creates your account. Been here before? It signs you in.</p><label htmlFor="s-e">Email<input id="s-e" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><p className="late" role="alert">{error}</p><button className="b" disabled={busy}>{busy ? "Sending" : "Email me a code"}</button></form>
        : <form className="stack" onSubmit={check}><p className="break">Type the code we sent to <b>{email}</b>. It can take a minute, and it may be in spam.</p><label htmlFor="s-c">Code<input id="s-c" className="code" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={10} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /></label><p className="late" role="alert">{error}</p><button className="b" disabled={busy}>{busy ? "Checking" : "Sign in"}</button><div className="row"><button type="button" className="l" disabled={busy} onClick={() => send()}>Send a new code</button><button type="button" className="l" onClick={() => { setSent(false); setCode(""); setError(""); }}>Change email</button></div></form>}
    </div></main>
  );
}

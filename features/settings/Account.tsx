"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui";
import { stopReminders } from "@/lib/push";
import { say, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { leave, sync } from "@/lib/sync";

export function Account({ email }: { email: string | null }) {
  const router = useRouter(), [ask, setAsk] = useState<"" | "out" | "delete">(""), [busy, setBusy] = useState(false);
  const out = async (force = false) => {
    const db = supabase()!;
    setBusy(true); await sync(db); setBusy(false);
    const { dirty, owner } = useStore.getState();
    if (dirty.length && !force) return setAsk("out");
    await stopReminders().catch(() => {});
    await db.auth.signOut({ scope: "local" });
    leave(owner); router.push("/");
  };
  const remove = async () => {
    const db = supabase()!, { owner } = useStore.getState();
    setBusy(true);
    const { error } = await db.rpc("delete_my_account");
    setBusy(false);
    if (error) return say("That didn't work. Check your network and try again.");
    await db.auth.signOut({ scope: "local" });
    leave(owner); router.push("/");
  };
  if (!email) return <div className="panel stack"><h2>Keep your plan safe</h2><p>Right now it lives on this device only. Sign in with your email and it follows you to any phone or laptop.</p><Link className="b" href="/signin">Sign in with email</Link></div>;
  return (
    <div className="panel stack"><h2>Your account</h2><p className="break">Signed in as <b>{email}</b>. Your plan is saved to your account.</p>
      <div className="row"><button type="button" className="b q" disabled={busy} onClick={() => out()}>Sign out</button><button type="button" className="l bad" onClick={() => setAsk("delete")}>Delete my account</button></div>
      {ask === "out" && <Dialog title="Some changes haven't saved yet" onClose={() => setAsk("")}><p>You seem to be offline. If you sign out now, the last things you typed will be lost.</p><div className="row"><button type="button" className="b" onClick={() => setAsk("")}>Stay signed in</button><button type="button" className="l bad" onClick={() => out(true)}>Sign out anyway</button></div></Dialog>}
      {ask === "delete" && <Dialog title="Delete your account?" onClose={() => setAsk("")}><p>This removes your account and your whole plan from every device. It can&apos;t be undone. Copy a backup first if you might want it.</p><div className="row"><button type="button" className="b" onClick={() => setAsk("")}>Keep my account</button><button type="button" className="l bad" disabled={busy} onClick={remove}>Delete everything</button></div></Dialog>}</div>
  );
}

"use client";
import { useState } from "react";
import { show } from "@/lib/dates";
import { planSummary, plural } from "@/lib/plan";
import { say } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { choose, useChoice } from "@/lib/sync";
import type { Docs } from "@/lib/types";
import { Dialog } from "./ui";

function Option({ where, docs, busy, onPick }: { where: string; docs: Docs; busy: boolean; onPick: () => void }) {
  const p = planSummary(docs);
  return (
    <div className="pick">
      <p className="tag">{where}</p><h3 className="break">{p.title}</h3>
      <p className="sm">{plural(p.projects, "project")} · {plural(p.checkIns, "check-in")} · {plural(p.habits, "habit")}</p>
      {p.last > Date.UTC(2025, 0, 1) && <p className="sm soft">Last changed {show(p.last, { day: "numeric", month: "long", year: "numeric" })}</p>}
      <button type="button" className="b" disabled={busy} onClick={onPick}>Keep this one</button>
    </div>
  );
}

/** Shown when someone signs in on a phone with a plan, and their account already has a different one. */
export function ChoosePlan() {
  const { choice, open } = useChoice(), [busy, setBusy] = useState(false);
  if (!choice || !open) return null;
  const pick = async (keep: "device" | "account") => {
    const db = supabase(); if (!db) return;
    setBusy(true); await choose(db, keep); setBusy(false);
    say(keep === "device" ? "Saved this phone's plan to your account" : "Opened the plan from your account");
  };
  return (
    <Dialog title="Which plan do you want to keep?" onClose={() => useChoice.setState({ open: false })}>
      <p>This phone has a plan you made before signing in, and your account already has one. Keep one of them. The other will be deleted.</p>
      <div className="picks">
        <Option where="On this phone" docs={choice.device} busy={busy} onPick={() => void pick("device")} />
        <Option where="In your account" docs={choice.account} busy={busy} onPick={() => void pick("account")} />
      </div>
      <p className="sm soft">Not sure? Choose later. Until then, you&apos;ll see the plan on this phone and nothing is deleted.</p>
      <button type="button" className="l" disabled={busy} onClick={() => useChoice.setState({ open: false })}>Decide later</button>
    </Dialog>
  );
}

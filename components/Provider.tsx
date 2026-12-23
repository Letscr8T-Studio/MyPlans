"use client";
import { useEffect } from "react";
import { listenForInstall } from "@/lib/install";
import { meta } from "@/lib/plan";
import { lastOwner, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { enter, syncSoon } from "@/lib/sync";
import { ChoosePlan } from "./ChoosePlan";
import { Toast } from "./Toast";

/** Opens the plan, keeps it in step with the account, and sets the person's colours. */
export function Provider({ children }: { children: React.ReactNode }) {
  const pal = useStore((s) => meta(s.docs).pal ?? "");
  useEffect(() => { if (pal) document.documentElement.dataset.pal = pal; else delete document.documentElement.dataset.pal; }, [pal]);

  useEffect(() => {
    const db = supabase(), s = useStore.getState();
    s.open(db ? lastOwner() : "local");
    listenForInstall();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (!db) return;
    let user = "";
    const { data } = db.auth.onAuthStateChange((event, session) => {
      const id = session?.user.id ?? "";
      if (id && id !== user) { user = id; setTimeout(() => { void enter(db, id); void db.rpc("touch"); }, 0); }
      else if (!id) {
        // The sign-in ran out. Keep the plan on this device and ask, so nothing is lost.
        user = "";
        if (useStore.getState().owner !== "local" && (event === "SIGNED_OUT" || navigator.onLine)) useStore.getState().setSave("signedout");
      }
    });
    const again = () => { if (user && document.visibilityState === "visible" && navigator.onLine) void enter(db, user); };
    const off = useStore.subscribe((now, old) => { if (user && now.dirty !== old.dirty && now.dirty.length) syncSoon(db); });
    addEventListener("online", again); document.addEventListener("visibilitychange", again);
    const timer = setInterval(() => { if (useStore.getState().save === "waiting") again(); }, 30000);
    return () => { data.subscription.unsubscribe(); off(); removeEventListener("online", again); document.removeEventListener("visibilitychange", again); clearInterval(timer); };
  }, []);
  return <>{children}<ChoosePlan /><Toast /></>;
}

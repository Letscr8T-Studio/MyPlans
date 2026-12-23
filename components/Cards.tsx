"use client";
import { useEffect, useState } from "react";
import { install, isAndroid, isInstalled, isIOS, useInstall } from "@/lib/install";
import { say } from "@/lib/store";

/** Offers the home screen icon in Settings, in the way each phone allows. The first offer is the setup popup on Today. */
export function InstallCard() {
  const ask = useInstall((s) => s.ask), done = useInstall((s) => s.done), [mode, setMode] = useState<"" | "ios" | "android" | "other">("");
  useEffect(() => { if (!isInstalled()) setMode(isIOS() ? "ios" : isAndroid() ? "android" : "other"); }, []);
  if (!mode || done || (mode === "other" && !ask)) return null;
  return (
    <div className="panel note">
      <div><h3>Put MyPlans on your home screen</h3><p>{mode === "ios" ? "In Safari, tap the Share button, then “Add to Home Screen”. Open it from there and sign in once more." : ask ? "It opens like any other app, even with bad network." : "Tap the browser menu ⋮, then “Install app” or “Add to Home screen”."}</p></div>
      {ask && <div className="row"><button type="button" className="b" onClick={async () => { if (await install()) say("MyPlans is on your home screen"); }}>Add it</button></div>}
    </div>
  );
}

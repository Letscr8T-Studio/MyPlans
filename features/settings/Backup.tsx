"use client";
import { useState } from "react";
import { asText, pack, unpack } from "@/lib/backup";
import { say, useStore } from "@/lib/store";

const copy = async (text: string, ok: string) => { try { await navigator.clipboard.writeText(text); say(ok); } catch { say("Your browser didn't allow copying"); } };

export function Backup() {
  const [text, setText] = useState(""), [error, setError] = useState("");
  const save = () => {
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([pack(useStore.getState().docs)], { type: "application/json" }));
    a.href = url; a.download = "myplans-backup.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const bring = (from: string) => {
    const docs = unpack(from);
    if (!docs) return setError("That isn't a full backup. Copy the whole text, from the first bracket to the last.");
    const undo = useStore.getState().replaceAll(docs);
    setText(""); setError(""); say("Plan replaced", undo);
  };
  return (
    <div className="stack"><h2>Backup</h2><div className="row"><button type="button" className="b q" onClick={() => copy(pack(useStore.getState().docs), "Backup copied. Paste it somewhere safe.")}>Copy backup</button><button type="button" className="b q" onClick={save}>Download</button><button type="button" className="b q" onClick={() => copy(asText(useStore.getState().docs), "Plan copied as text")}>Copy as text</button></div>
      <details><summary>Bring in a plan from a backup</summary><div className="stack">
        <label htmlFor="b-f">Choose the file<input id="b-f" type="file" accept="application/json,.json" onChange={async (e) => { const f = e.target.files?.[0]; if (f) bring(await f.text()); e.target.value = ""; }} /></label>
        <label htmlFor="b-t">Or paste it here<textarea id="b-t" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label><p className="late" role="alert">{error}</p>
        <button type="button" className="b q" disabled={!text.trim()} onClick={() => bring(text)}>Replace my plan with this</button></div></details></div>
  );
}

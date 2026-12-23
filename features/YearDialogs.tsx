"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui";
import { newProject, projects } from "@/lib/plan";
import { useStore } from "@/lib/store";

export function AddProject({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState(""), router = useRouter(), put = useStore((s) => s.put);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const last = projects(useStore.getState().docs).at(-1), p = newProject(name.trim(), "s", (last?.o ?? -1) + 1);
    put(p); onClose(); router.push(`/project?id=${p.id}`);
  };
  return <Dialog title="Add a goal" onClose={onClose}><form className="stack" onSubmit={add}><label htmlFor="new-name">What is it?<input id="new-name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Launch my shop" /></label><div className="row"><button className="b">Add goal</button><button type="button" className="b q" onClick={onClose}>Cancel</button></div></form></Dialog>;
}

"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog, Field } from "@/components/ui";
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
  return <Dialog title="Add a project" onClose={onClose}><form className="stack" onSubmit={add}><label htmlFor="new-name">What is it?<input id="new-name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Launch my shop" /></label><div className="row"><button className="b">Add project</button><button type="button" className="b q" onClick={onClose}>Cancel</button></div></form></Dialog>;
}

export function EditTitle({ onClose }: { onClose: () => void }) {
  const base = { k: "s" };
  return <Dialog title="Edit title" onClose={onClose}><Field doc="meta" name="title" base={base} label="Name this plan" placeholder="My 2027" maxLength={60} /><Field doc="meta" name="why" base={base} label="One line about the year" placeholder="The year I finish what I start" maxLength={140} /><button type="button" className="b" onClick={onClose}>Done</button></Dialog>;
}

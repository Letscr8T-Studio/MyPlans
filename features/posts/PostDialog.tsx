"use client";
import { useState } from "react";
import { Dialog } from "@/components/ui";
import { PLATFORMS, STAGES } from "@/lib/constants";
import { posts, projects, uid } from "@/lib/plan";
import { say, useStore } from "@/lib/store";
import type { Post } from "@/lib/types";

export function PostDialog({ post, onClose }: { post: Partial<Post>; onClose: () => void }) {
  const { docs, put, remove } = useStore.getState(), [c, setC] = useState(post);
  const set = (k: keyof Post) => (e: { target: { value: string } }) => setC({ ...c, [k]: k === "st" ? +e.target.value : e.target.value });
  const themes = [...new Set(posts(docs).map((p) => p.pl).filter(Boolean))];
  const save = (e: React.FormEvent) => { e.preventDefault(); put({ ...c, id: c.id ?? `c-${uid()}`, k: "c", st: c.st ?? 0 } as Post); onClose(); say(c.d ? "Post saved" : "Saved to your idea bank"); };
  const drop = () => { const undo = remove(post.id!); onClose(); say("Post deleted", undo); };
  const copy = async () => { try { await navigator.clipboard.writeText(c.c ?? ""); say("Caption copied"); } catch { say("Your browser didn't allow copying"); } };
  return (
    <Dialog title={post.id ? "Edit post" : "Add a post"} onClose={onClose}><form className="stack" onSubmit={save}>
      <label htmlFor="o-t">What is it about?<input id="o-t" value={c.t ?? ""} onChange={set("t")} placeholder="How we chose the name" /></label>
      <label htmlFor="o-h">First line or first three seconds<input id="o-h" value={c.h ?? ""} onChange={set("h")} placeholder="We nearly gave up" /></label>
      <div className="f2"><label htmlFor="o-f">Platform<input id="o-f" list="plats" value={c.pf ?? ""} onChange={set("pf")} /></label><label htmlFor="o-l">Theme<input id="o-l" list="themes" value={c.pl ?? ""} onChange={set("pl")} placeholder="Teach, Story" /></label></div>
      <datalist id="plats">{PLATFORMS.map((p) => <option key={p} value={p} />)}</datalist><datalist id="themes">{themes.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="f2"><label htmlFor="o-d">Date<input id="o-d" type="date" min="2026-12-01" max="2028-01-31" value={c.d ?? ""} onChange={set("d")} /></label><label htmlFor="o-s">Stage<select id="o-s" value={c.st ?? 0} onChange={set("st")}>{STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></label></div>
      <label htmlFor="o-p">For which project?<select id="o-p" value={c.p ?? ""} onChange={set("p")}><option value="">None</option>{projects(docs).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label htmlFor="o-c">Caption or script<textarea id="o-c" rows={5} value={c.c ?? ""} onChange={set("c")} /></label>
      <label htmlFor="o-r">How did it do?<input id="o-r" value={c.r ?? ""} onChange={set("r")} placeholder="4,200 views, 12 enquiries" /></label>
      <div className="row"><button className="b">Save post</button>{c.c && <button type="button" className="b q" onClick={copy}>Copy caption</button>}<button type="button" className="b q" onClick={onClose}>Cancel</button>{post.id && <button type="button" className="l bad" onClick={drop}>Delete</button>}</div>
    </form></Dialog>
  );
}

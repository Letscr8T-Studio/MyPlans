"use client";
import { useState } from "react";
import { STAGES } from "@/lib/constants";
import { at, show } from "@/lib/dates";
import { useStore } from "@/lib/store";
import type { Post } from "@/lib/types";
import { PostDialog } from "./PostDialog";

export function PostRow({ post }: { post: Post }) {
  const [open, setOpen] = useState(false), patch = useStore((s) => s.patch), st = post.st ?? 0;
  return (
    <div className="li">{post.d && <time>{show(at(post.d))}</time>}
      <button type="button" className="g" onClick={() => setOpen(true)}>{post.t || "Open slot"}<br /><span className="tag">{[post.pf, post.pl].filter(Boolean).join(", ")}</span></button>
      <button type="button" className={`po pill s${st}`} aria-label={`${STAGES[st]}, move to next stage`} onClick={() => patch(post.id, { st: (st + 1) % 4 })}>{STAGES[st]}</button>
      {open && <PostDialog post={post} onClose={() => setOpen(false)} />}</div>
  );
}

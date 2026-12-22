"use client";
import { VERSES } from "@/lib/verses";
import { thisWeek } from "@/lib/dates";

/** This week's scripture, or a fixed one. */
export function Verse({ index }: { index?: number }) {
  const [text, ref] = VERSES[index ?? thisWeek()];
  return <figure className={`vs${text.length > 110 ? " long" : ""}`}><blockquote>{text}</blockquote><figcaption>{ref}</figcaption></figure>;
}

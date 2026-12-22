import type { Metadata } from "next";
import { Posts } from "@/features/posts/Posts";

export const metadata: Metadata = { title: "Socials" };
export default function Page() { return <Posts />; }

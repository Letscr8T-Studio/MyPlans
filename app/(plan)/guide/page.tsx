import type { Metadata } from "next";
import { Guide } from "@/features/Guide";

export const metadata: Metadata = { title: "How it works" };
export default function Page() { return <Guide />; }

import type { Metadata } from "next";
import { Stats } from "@/features/Stats";

export const metadata: Metadata = { title: "Numbers", robots: { index: false } };
export default function Page() { return <Stats />; }

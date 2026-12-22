import type { Metadata } from "next";
import { Start } from "@/features/start/Start";

export const metadata: Metadata = { title: "Start" };
export default function Page() { return <Start />; }

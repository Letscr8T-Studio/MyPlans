import type { Metadata } from "next";
import { Week } from "@/features/Week";

export const metadata: Metadata = { title: "Week" };
export default function Page() { return <Week />; }

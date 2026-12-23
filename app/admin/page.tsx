import type { Metadata } from "next";
import { Overview } from "@/features/admin/Overview";

export const metadata: Metadata = { title: "Overview · Owner" };
export default function Page() { return <Overview />; }

import type { Metadata } from "next";
import { Analytics } from "@/features/admin/Analytics";

export const metadata: Metadata = { title: "Analytics · Owner" };
export default function Page() { return <Analytics />; }

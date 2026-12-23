import type { Metadata } from "next";
import { Reminders } from "@/features/admin/Reminders";

export const metadata: Metadata = { title: "Reminders · Owner" };
export default function Page() { return <Reminders />; }

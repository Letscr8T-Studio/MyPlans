import type { Metadata } from "next";
import { System } from "@/features/admin/System";

export const metadata: Metadata = { title: "System · Owner" };
export default function Page() { return <System />; }

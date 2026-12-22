import type { Metadata } from "next";
import { Vision } from "@/features/Vision";

export const metadata: Metadata = { title: "Vision" };
export default function Page() { return <Vision />; }

import type { Metadata } from "next";
import { Vision } from "@/features/Vision";

export const metadata: Metadata = { title: "My 2027" };
export default function Page() { return <Vision />; }

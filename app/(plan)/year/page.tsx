import type { Metadata } from "next";
import { Year } from "@/features/Year";

export const metadata: Metadata = { title: "My year" };
export default function Page() { return <Year />; }

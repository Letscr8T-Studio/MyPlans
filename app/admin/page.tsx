import type { Metadata } from "next";
import { Admin } from "@/features/Admin";

export const metadata: Metadata = { title: "Owner dashboard", robots: { index: false } };
export default function Page() { return <Admin />; }

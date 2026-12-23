import type { Metadata } from "next";
import "@fontsource-variable/newsreader";
import { AdminShell } from "@/features/admin/AdminShell";

export const metadata: Metadata = { title: "Owner dashboard", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <AdminShell>{children}</AdminShell>; }

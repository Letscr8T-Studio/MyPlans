import type { Metadata } from "next";
import { HabitsPage } from "@/features/Habits";

export const metadata: Metadata = { title: "Habits" };
export default function Page() { return <HabitsPage />; }

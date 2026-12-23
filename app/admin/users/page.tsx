import type { Metadata } from "next";
import { Users } from "@/features/admin/Users";

export const metadata: Metadata = { title: "Users · Owner" };
export default function Page() { return <Users />; }

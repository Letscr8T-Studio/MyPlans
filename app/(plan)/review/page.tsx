import type { Metadata } from "next";
import { Review } from "@/features/Review";

export const metadata: Metadata = { title: "Review" };
export default function Page() { return <Review />; }

import type { Role } from "./types";

export const ROLE: Record<Role, string> = { f: "Main", s: "Keep going", p: "Later" };
export const ROLES: Role[] = ["f", "s", "p"];
export const AREAS = ["Product", "Marketing", "Social media", "Sales", "Hiring", "Customers", "Money", "Admin", "Learning"];
export const PLATFORMS = ["Instagram", "TikTok", "YouTube", "LinkedIn", "WhatsApp Status", "Facebook", "X", "Threads", "Snapchat", "Pinterest", "Blog", "Newsletter", "Podcast"];
export const STAGES = ["Idea", "Drafting", "Ready", "Posted"];
export const FEEL = [
  { name: "Amazing", color: "#ff5f8f", mouth: "M20 34q12 16 24 0z" },
  { name: "Good", color: "#ffbe3d", mouth: "M20 36q12 12 24 0" },
  { name: "Okay", color: "#62cd92", mouth: "M22 40h20" },
  { name: "Tired", color: "#68b8f2", mouth: "M25 42q7-5 14 0" },
  { name: "Hard", color: "#b49bf0", mouth: "M21 44q11-12 22 0" },
];
export const PALETTES = [
  { id: "", name: "Sorbet", a: "#d3205f", b: "#ffdce8" },
  { id: "citrus", name: "Citrus", a: "#cf4410", b: "#ffe3c7" },
  { id: "garden", name: "Garden", a: "#12774a", b: "#cff2d8" },
  { id: "ocean", name: "Ocean", a: "#1c5bd0", b: "#cfe9ff" },
];
export const HOW_OFTEN: [number, string][] = [[1, "Once a week"], [2, "2 times a week"], [3, "3 times a week"], [4, "4 times a week"], [5, "5 times a week"], [6, "6 times a week"], [7, "Every day"], [0, "One-off"]];
export const often = (n: number) => HOW_OFTEN.find(([v]) => v === n)?.[1] ?? "One-off";
export const SUPPORT_URL = process.env.NEXT_PUBLIC_SUPPORT_URL || "";
/** Where people can write with questions, ideas or problems. Shown on the welcome page, in More, Settings and Privacy. */
export const CONTACT_EMAIL = "ayibakep@gmail.com";

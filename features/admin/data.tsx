"use client";
import { createContext, useContext } from "react";
import { at } from "@/lib/dates";

export interface Day { day: string; n: number; joined: number; checked: number }
export interface Uses { habits: number; gratitude: number; weekly: number; review: number; socials: number; vision: number; reminders: number }
export interface Numbers {
  people: number; joined_today: number; joined_week: number; today: number; week: number; month: number; could_return: number; returned: number;
  set_up: number; checked_ever: number; regulars: number; checked_today: number; checked_week: number; check_ins: number; habit_ticks_week: number;
  feels_week: number[]; uses: Uses; phones: number; hours: Record<string, number>; sent_today: number; job: { ran_at: string; due: number } | null;
  db_bytes: number; sign_ins_day: number; owners: string[]; days: Day[];
}
export interface Person {
  id: string; email: string; name: string | null; joined: string; last_sign_in: string | null; last_seen: string | null;
  days_opened: number; check_ins: number; checks_week: number; habits: number; projects: number; posts: number; reminder_hour: number | null;
}
export interface Admin { s: Numbers; people: Person[]; me: string; loadedAt: number; reload: () => void; busy: boolean }

export const AdminData = createContext<Admin | null>(null);
export const useAdmin = () => useContext(AdminData)!;

export const FREE_DB = 500 * 1024 * 1024, GMAIL_DAY = 500;
export const pc = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
export const fmt = (n: number) => (n >= 1e4 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K` : n.toLocaleString("en-GB"));
export const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4);
  return m < 2 ? "just now" : m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`;
};
export const hourName = (h: number) => (h === 0 ? "12 am" : h < 12 ? `${h} am` : h === 12 ? "12 noon" : `${h - 12} pm`);
export const daysSince = (iso: string | null) => (iso ? Math.round((at(new Date().toISOString().slice(0, 10)) - at(iso.slice(0, 10))) / 864e5) : null);
export const shortDate = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export type Status = "ok" | "mid" | "bad" | "new";
export const STATUS: Record<Status, string> = { ok: "Active", mid: "Quiet", bad: "Gone quiet", new: "Hasn't started" };
/** Where each person is, so the owner knows who to encourage. */
export const statusOf = (p: Person): Status => {
  const d = daysSince(p.last_seen);
  if (!p.projects && !p.check_ins && !p.habits) return "new";
  if (d != null && d < 7) return "ok";
  if (d != null && d < 30) return "mid";
  return "bad";
};
export const lastOpened = (p: Person) => { const d = daysSince(p.last_seen); return d == null ? "Never" : d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`; };
export const displayName = (p: Person) => p.name || p.email.split("@")[0];

/** The Supabase project's own dashboard, for jobs only it can do. */
export const supabaseDashboard = () => {
  const ref = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  return ref ? `https://supabase.com/dashboard/project/${ref}` : "https://supabase.com/dashboard";
};

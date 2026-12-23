import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy" };
const PARTS = [
  ["Before you sign in", "Your plan stays on your phone or laptop. Nothing is sent to us."],
  ["After you sign in", "We keep your email address and your plan in our database, so it can open on your other devices. The database rules let only your account open your plan in the app. The person who runs MyPlans looks after that database, and does not read plans."],
  ["What the person who runs MyPlans sees", "A private page with your email, the first name you gave, when you joined, and simple counts: how many days you opened the app and checked in, how many habits and projects you have, and whether reminders are on. It never shows what you wrote or what you're grateful for. How people felt is only shown as one total for everyone."],
  ["What we count", "The days you open the app while signed in, so we know how many people come back. We do not use advertising or tracking cookies, and we never sell anything."],
  ["Reminders", "If you turn them on, we keep an address that lets us notify that one phone, the time you chose and your time zone. Turning them off deletes it."],
  ["Leaving", "In Settings you can copy your whole plan, or delete your account. Deleting removes your email, your plan and your reminders."]];
export default function Page() {
  return <main className="sheet"><div className="card stack"><Link className="l" href="/">MyPlans</Link><h1>Privacy</h1>{PARTS.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}<div><h3>Questions</h3><p>Email <a className="l" href={`mailto:${CONTACT_EMAIL}?subject=MyPlans privacy`}>{CONTACT_EMAIL}</a> about anything on this page, or to ask us to delete your data.</p></div></div></main>;
}

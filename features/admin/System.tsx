"use client";
import { PageHead } from "./AdminShell";
import { Meter } from "./Charts";
import { FREE_DB, GMAIL_DAY, supabaseDashboard, useAdmin } from "./data";
import { Health } from "./Overview";

export function System() {
  const { s } = useAdmin(), sb = supabaseDashboard();
  const links: [string, string, string][] = [
    ["Users and accounts", `${sb}/auth/users`, "Find or delete an account. Deleting removes their plan and reminders too."],
    ["Sign-in logs", `${sb}/logs/auth-logs`, "If someone says no code arrived, look here first."],
    ["Email templates", `${sb}/auth/templates`, "The code email people receive."],
    ["Scheduled jobs", `${sb}/integrations/cron/jobs`, "The hourly reminder job and its recent runs."],
    ["SQL Editor", `${sb}/sql/new`, "Where you run schema.sql after updates."],
  ];
  return (
    <>
      <PageHead title="System" text="Is everything running, and where to go when something needs fixing." />
      <section className="adm-grid two">
        <div className="adm-card"><div className="adm-card-h"><h2>Health</h2></div><Health /></div>
        <div className="adm-card">
          <div className="adm-card-h"><h2>Free plan limits</h2></div>
          <Meter label="Database space" value={s.db_bytes} max={FREE_DB} note={`${(s.db_bytes / 1048576).toFixed(1)} MB used of 500 MB. Plans are small, so this lasts a long time.`} />
          <Meter label="Sign-in emails today" value={s.sign_ins_day} max={GMAIL_DAY} note={`${s.sign_ins_day} of about ${GMAIL_DAY}. Codes come from your Gmail, which has a daily limit.`} />
        </div>
      </section>
      <section className="adm-grid two">
        <div className="adm-card">
          <div className="adm-card-h"><h2>Open in Supabase</h2></div>
          <div className="adm-links">{links.map(([t, href, about]) => <a key={t} href={href} target="_blank" rel="noopener"><b>{t} <span aria-hidden="true">↗</span></b><span>{about}</span></a>)}</div>
        </div>
        <div className="adm-card adm-prose">
          <h2>Good to know</h2>
          <ul>
            <li><b>Owners:</b> {s.owners.join(", ") || "none"}. To add one, they sign in once, then run the <code>insert into public.admins</code> line from schema.sql with their email.</li>
            <li><b>Backups:</b> the free plan has no automatic backups. Each person&apos;s plan is also kept on their phone, and they can copy a backup in Settings.</li>
            <li><b>Sleeping database:</b> free projects pause after 7 quiet days. The hourly reminder job keeps it awake. If it ever pauses, open Supabase and press Restore.</li>
            <li><b>Sign-in emails:</b> if people say no code arrived, ask them to check spam, then look at the sign-in logs.</li>
            <li><b>Privacy:</b> this dashboard shows names, emails and counts, never what people wrote. The privacy page promises that.</li>
          </ul>
        </div>
      </section>
    </>
  );
}

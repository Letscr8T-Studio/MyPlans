# MyPlans

A yearly planner people can put on their home screen. They pick three things, take small weekly steps, plan posts, and check in each day with how it felt.

Next.js (App Router), TypeScript, Zustand and Supabase. Plans are saved on the device first, so it works with bad network, and sync to the person's account after they sign in.

## Try it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without any settings the whole app works, saved on that device only, with sign-in hidden.

## Put it online

1. **Supabase.** Make a new project. Open SQL Editor, paste all of `supabase/schema.sql`, and run it.
2. **Sign-in email.** In Authentication > Emails, put the code in both the "Magic Link" and "Confirm signup" templates:
   `<p>Your MyPlans code is <b>{{ .Token }}</b></p>`
   Without this, people get a link and no code.
3. **Email sender.** In Authentication > SMTP, connect your own sender (Resend works well). Supabase's built-in sender is for testing and only sends a few emails an hour.
4. **Hosting.** Push this folder to GitHub and import it in Vercel. Add the settings from `.env.example`. Start with the two `NEXT_PUBLIC_SUPABASE_` values and `NEXT_PUBLIC_SITE_URL`.
5. **Check it.** Open the site on your phone, sign in, add a project, then sign in on your laptop. The project should be there.

Turn these on when you are ready:

- **Daily reminders.** Run `npm run keys`, add the VAPID values, `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` in Vercel, and redeploy. Then fill in and run `supabase/reminders.sql`.
- **Owner dashboard.** Sign in once with the owner's email (the code sign-in, no password), then run `schema.sql` again: it makes that email the owner. The dashboard is at `/admin`, and in the More menu for the owner. To add another owner, run the `insert into public.admins` line with their email.

## Bring in a plan from the first version

In the old planner choose "Back up my plan", then "Copy backup". In MyPlans go to Settings > Backup > "Bring in a plan from a backup" and paste it.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app` | Addresses, page titles, the reminder route |
| `features` | One file or folder per page |
| `components` | Shared pieces: menu, buttons, dialogs, the year grid |
| `lib` | Saving, syncing, dates, sums, scriptures |
| `supabase` | The database and its privacy rules |
| `public/sw.js` | Opening offline and showing reminders |
| `tests` | Database privacy tests and sums. Run `npm test` |

`YEAR` and the week 1 date are in `lib/dates.ts`, for when 2028 comes.

Scripture is from the Berean Standard Bible, which is in the public domain.

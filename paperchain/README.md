# Paperchain

A shared streak app: accounts, friends, streak savers, a morning quote and phone notifications.
Until you do step 1, it runs as a preview with sample friends.

## 1. Accounts (Supabase)
1. Make a project at supabase.com.
2. Open **SQL Editor**. Paste in all of `schema.sql` and press **Run**. Then do the same with `schema-2.sql`, then `schema-3.sql`. Once each, in that order.
3. Open **Authentication > Sign In / Providers > Email** and turn **Confirm email** off for now.
   Supabase's built-in email is only for testing, so sign-ups would get stuck waiting for a message.
4. In the project's API settings, copy the **Project URL** and the **publishable** (or **anon**) key into `public/config.js`.

## 2. Put it online (GitHub and Netlify)
1. Upload everything in this folder to a new GitHub repository, keeping the folders as they are.
2. In Netlify, import that repository. Leave the build command empty. The rest is already set.
   Dragging the folder onto Netlify will not work, because notifications need the GitHub route.
3. In Supabase, **Authentication > URL Configuration**, set **Site URL** to your Netlify address.

## 3. Phone notifications
1. In Netlify, open your site's **Environment variables** and add two:
   - `SUPABASE_URL`: the same Project URL
   - `SUPABASE_SECRET_KEY`: the **secret** (or **service_role**) key from Supabase. Mark it as secret.
   This key can read everything. Put it only here, never in `config.js` or GitHub.
2. Redeploy the site.
3. On your phone, open the site. On iPhone, tap Share > Add to Home Screen, and open it from that icon.
4. Go to **You > Phone notifications > Turn on for this device**. A test arrives right away.

Everyone turns it on for their own phone. The site checks every 15 minutes, so an 8 am quote can come a few minutes after 8,
and nudges and cheers can take up to 15 minutes.

## Before you invite lots of people
- Connect an email service under Supabase's **SMTP settings**. "Forgot password" needs it. Then turn **Confirm email** back on.
- Check the limits of your Supabase and Netlify plans. Free Supabase projects can pause when nobody uses them.

## Quotes
They are in `public/quotes.js`, with where each one is from. Add people or quotes there for everyone,
or use **Choose who > Add my own quotes** in the app to paste in a batch for just you.

## How streaks work
- Set a streak goal and you get a celebration when you reach it, plus a phone notification if yours are on.
- Every-day streaks break after one missed day. Weekly ones count weeks where you hit your number of days.
- Everyone gets 2 savers a month. One mends yesterday on an every-day streak, yours or a friend's.
- Friends see only streaks you share. The database enforces this, not just the page.

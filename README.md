# BIDO

A social app to connect, share and discover.

**Live:** https://bido-five.vercel.app

## Features

| Feature | With an account | Demo mode |
|---|---|---|
| Home posts, photos, videos, likes, comments | Shared through Supabase | Saved on the device |
| Messages between two people | Shared through Supabase | Sample chats |
| Private account and follow requests | Yes | No |
| Block / unblock | Enforced by the database | Hides names on the device |
| Profile and password settings | Yes | Profile only |
| English / Kirundi | Yes | Yes |
| Data Saver and notification settings | Yes | Yes |

### Current limits

- Reels, Stories, Groups and Market are not shared between users yet.
- Live is a camera preview only. It does not broadcast.
- Notifications appear inside the app only (no push notifications).

## Project files

| File | Purpose |
|---|---|
| `App.js` | Screens, navigation and Settings |
| `Login.js` | Sign up, log in, password reset, Supabase connection |
| `Cloud.js` | Posts, messages, follows, blocks, notifications |
| `i18n.js` | English and Kirundi text |

The `.zip` files hold a separate Expo version and are not used by the web app.

## Run locally

```bash
npm install
npx expo start --web
```

## Deploy

Vercel builds the app with `npx expo export -p web` (see `vercel.json`).

## Supabase setup

- The app uses tables that start with `bido_` and a private storage bucket named `bido-media`, all protected by Row Level Security.
- In **Authentication → URL Configuration**, add your site URL to **Site URL** and **Redirect URLs**.
- Use only the **publishable** key in the app. Never commit a secret or `service_role` key.

# Changelog

What has changed in this project, newest first. Read the top entry to see where things
stand.

**Contributors, including AI sessions:** add an entry in the same branch as your change,
before you push. Always do this for a new feature. Skip it for typos and tidying.

Copy this to the top of the list:

```
## YYYY-MM-DD: short title

- What people can now see or do
- Anything removed, or that works differently
- New setup steps, settings or known gaps
```

Keep it short and in plain words. This repo is public, so leave out keys, personal
details and anyone's workout data.

## 2026-12-29: Add the cycle tracking idea

- [`PRODUCT_IDEA.md`](PRODUCT_IDEA.md) describes the first idea: training with your cycle,
  phase medals, flexible streaks and Cycle Wrapped
- It is a draft for discussion. Nothing in it has been built yet

## 2026-12-28: Fix the live site

- `vercel.json` tells Vercel to build the project as Next.js. Without it, every page on the
  live site showed "404 not found"
- `.env.production` holds the live site's address, which login needs. It is in the repo, so
  never put keys in it

## 2026-12-28: Fresh start with a plain base app

The earlier site was replaced. This is now the starting point for every new idea.

- Log in with Hevy and see your own workouts, with photos and videos
- Workout details, with records for heaviest weight and best set volume
- A Workout tab with workouts you repeat, and a practice log that saves nothing
- Profile with your Hevy photo, a bio, weekly volume, a calendar and your week streak
- The bio is saved only in your browser, because Hevy doesn't share bios with apps
- Built with Next.js, TypeScript and Tailwind, with unit tests for records, streak and
  weekly volume
- Removed the earlier static site, including cycle tracking, sample data, the privacy
  page and home screen icons

Known gaps are listed in the [README](README.md#before-this-goes-live).

## 2026-12-27: First version

- A static site that logged in with Hevy and showed recent workouts
- An early cycle tracking idea, since removed
- A working plan for trying several ideas

# Lift Log (working name)

A plain base app that shows your own Hevy workouts, for trying ideas on. Built for
Hevy Labs. It is an independent project and is not run or endorsed by Hevy.

- **Home:** your workouts, each opening to its sets and records
- **Workout:** workouts you repeat, with a practice log that saves nothing
- **Profile:** your photo and bio, weekly volume, a calendar and your week streak

## Start here

**This is a fresh start.** The base app only shows your Hevy workouts, and no new idea has
been built on it yet. The code before 28 December 2026 was an earlier experiment, so don't
plan from it.

1. Read the [changelog](CHANGELOG.md) to see what exists and what changed last.
2. Start a new branch from the latest base for each idea. Keep the base itself plain.
3. **Update the [changelog](CHANGELOG.md) as you go.** Before you push, add a short summary
   of what changed, especially for a new feature.

This applies to everyone, including AI coding sessions.

## Run it

1. Create `.env.development` with `APP_URL=http://localhost:3000`.
2. Create `.env.local` with `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET`. The Hevy app they
   belong to needs the return address `http://localhost:3000/oauth/callback`.
3. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

Git ignores both files. Never commit the keys. `npm test` runs the unit tests.

## Where things are

- `app/`: screens, login and the workouts endpoint
- `components/`: shared parts of the screens
- `lib/training/`: records, week streak, weekly volume and routines, with no screen code
- `lib/hevy.ts`: calls to Hevy

## Working plan

One repo and one Vercel project. Each idea gets its own branch. We compare them, pick the
strongest and merge that one.

1. Make one branch per idea or change.
2. Add a changelog entry.
3. Open a pull request into `main` and check it.
4. Merge once it looks right. The live site updates when `main` changes.

| Where | Hevy login | Use it for |
|---|---|---|
| Localhost | Yes, tested | Building with real workouts |
| Pull request test links | No, as Hevy needs each address added first | Checking that a change builds |
| Main link | Yes, once the steps below are done | What the judges see |

Add a database only when an idea needs one. Keep the `/oauth/callback` address and the
`HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` names, or login will break.

## Before this goes live

- [ ] Encrypt the login cookie. The Hevy access token is stored in it as plain text.
- [ ] Renew logins, which end after an hour. Each Hevy refresh token works only once.
- [ ] Set `APP_URL=https://hevy-starter.vercel.app` in Vercel, and check that Vercel builds
      the project as Next.js.
- [ ] Add a privacy page.
- [ ] Load workouts faster. About 230 workouts take around 6 seconds.

## To confirm

- [ ] What do the [Hevy Labs rules](https://www.hevyapp.com/labs/rules/) say about judging
      and entering more than one project?

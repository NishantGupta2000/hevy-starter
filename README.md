# Lift Log (working name)

A plain base app that shows your own Hevy workouts, for trying ideas on. Built for
Hevy Labs. It is an independent project and is not run or endorsed by Hevy.

- **Home:** your workouts, each opening to its sets and records
- **Workout:** workouts you repeat, with a practice log that saves nothing
- **Profile:** weekly volume, a calendar and your week streak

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

## Working plan (proposal)

### How we try several ideas

One repo and one Vercel project. Each idea gets its own page and folder, for
example `/ideas/recap`, and they all share one Hevy login. After about a week we
pick the strongest one and hide the rest.

| Where | Hevy login | Use it for |
|---|---|---|
| Localhost | Yes, if Hevy accepts a localhost address | Building with real workouts |
| Pull request test links | No, sample workouts | A quick look at a change |
| Staging link | Yes, once its address is added in Hevy | Trying ideas together |
| Main link | Yes | What the judges see |

### How we work together

1. One branch per idea or change.
2. Open a pull request and check its test link.
3. Merge to `main` once it looks right.

Hevy keys never go in the repo. For localhost they go in `.env.local`, which must
be in `.gitignore` before anyone creates it.

### Suggested stack

- Next.js with TypeScript, and Tailwind CSS
- No database until an idea needs one
- Keep the existing login logic, the `/oauth/callback` address, and the
  `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` names

### To confirm

- [ ] Is the Vercel project on Hobby or Pro? On Hobby, [Vercel only deploys
      commits by the account owner](https://vercel.com/docs/git) while the repo is
      private. Making the repo public avoids this.
- [ ] Does Hevy allow more than one return address for the app? If so, try adding
      `http://localhost:3000/oauth/callback`, and the staging address once it exists.
- [ ] What do the [Hevy Labs rules](https://www.hevyapp.com/labs/rules/) say about
      judging, public or private repos, and entering more than one project?

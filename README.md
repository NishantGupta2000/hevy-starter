# Penwing

Connects to a Hevy account and shows the last five workouts. Built for Hevy Labs.
Penwing is an independent project and is not run or endorsed by Hevy.

- `index.html`, `style.css`, `app.js`: the page
- `oauth/callback.html`: where Hevy returns people after they approve access
- `api/`: server code for login, workouts and log out

Set `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` in Vercel, under Settings >
Environment Variables. Never put them in these files. The app address is set
at the top of `api/_session.js`.

## Working plan (proposal)

The current page was only a connectivity test and can be thrown away. Nothing
below is built yet. Comment on the pull request if you disagree with any of it.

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

# Menstrual tracking

Shows how a lifter's Hevy workouts change across their menstrual cycle. Built for Hevy Labs.
Penwing is an independent project and is not run or endorsed by Hevy.

- `index.html`, `style.css`, `app.js`: the screens
- `cycle.js`: phase estimates, records and comparisons, all run in the browser
- `sample.js`: made-up data for the sample view, at `/?demo`
- `privacy.html`: what is stored and where
- `oauth/callback.html`: where Hevy returns people after they approve access
- `api/`: server code for login, workouts and log out

Set `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` in Vercel, under Settings >
Environment Variables. Never put them in these files. The app address is set
at the top of `api/_session.js`.


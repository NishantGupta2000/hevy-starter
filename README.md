# Penwing

Connects to a Hevy account and shows the last five workouts. Built for Hevy Labs.
Penwing is an independent project and is not run or endorsed by Hevy.

- `index.html`, `style.css`, `app.js`: the page
- `oauth/callback.html`: where Hevy returns people after they approve access
- `api/`: server code for login, workouts and log out

Set `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` in Vercel, under Settings >
Environment Variables. Never put them in these files. The app address is set
at the top of `api/_session.js`.

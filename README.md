# Hevy project starter

A blank installable website used to prove the setup before building a feature.

- `index.html`, `style.css`, `app.js`: the page
- `api/health.js`: a small piece of server code
- `oauth/callback.html`: placeholder for the Hevy login return page

Hevy keys belong in Vercel, under Settings > Environment Variables, as
`HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET`. Never put them in these files.

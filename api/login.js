// Sends the person to Hevy to approve access.
const crypto = require("node:crypto");
const s = require("./_session.js");

module.exports = (req, res) => {
  if (!s.configured()) return s.redirect(res, "/?error=setup");
  // Preview links have a different address, which Hevy would reject.
  if (process.env.VERCEL && "https://" + req.headers.host !== s.APP_URL) {
    return s.redirect(res, s.APP_URL + "/api/login");
  }
  const state = crypto.randomBytes(24).toString("base64url");
  const url = new URL("https://hevy.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.HEVY_CLIENT_ID);
  url.searchParams.set("redirect_uri", s.REDIRECT_URI);
  url.searchParams.set("state", state);
  s.redirect(res, url.toString(), [s.cookie(s.STATE, state, 600)]);
};

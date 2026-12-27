// Checks the reply from Hevy and swaps the one-time code for login tokens.
const crypto = require("node:crypto");
const s = require("./_session.js");

const same = (a, b) =>
  a.length > 0 && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

module.exports = async (req, res) => {
  const query = new URL(req.url, s.APP_URL).searchParams;
  const clearState = s.cookie(s.STATE, "", 0);
  const fail = (reason) => s.redirect(res, "/?error=" + reason, [clearState]);

  if (!s.configured()) return fail("setup");
  if (!same(query.get("state") || "", s.readCookie(req, s.STATE))) return fail("expired");
  if (query.get("error") === "access_denied") return fail("declined");
  const code = query.get("code");
  if (!code) return fail("login");

  try {
    const tokens = await s.requestTokens({ grant_type: "authorization_code", code });
    s.redirect(res, "/", [clearState, s.sessionCookie(s.toSession(tokens))]);
  } catch (e) {
    console.error(e.message);
    fail("login");
  }
};

// Forgets the login in this browser.
const s = require("./_session.js");

module.exports = (req, res) => {
  if (req.method !== "POST") return s.json(res, 405, { error: "method" });
  s.json(res, 200, { ok: true }, [s.cookie(s.SESSION, "", 0)]);
};

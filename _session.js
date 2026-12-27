// Shared helpers. Login tokens are encrypted and kept in a cookie that page scripts cannot read.
const crypto = require("node:crypto");

const APP_URL = "https://hevy-starter.vercel.app";
const REDIRECT_URI = APP_URL + "/oauth/callback";
const TOKEN_URL = "https://hevy.com/api/token";
const SESSION = "__Host-session";
const STATE = "__Host-state";
const MONTH = 60 * 60 * 24 * 30;

const key = () =>
  Buffer.from(crypto.hkdfSync("sha256", process.env.HEVY_CLIENT_SECRET, "", "penwing-session", 32));

function seal(data) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(data), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

function open(text) {
  try {
    const raw = Buffer.from(text, "base64url");
    const d = crypto.createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8"));
  } catch {
    return null;
  }
}

function readCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return "";
}

const cookie = (name, value, maxAge) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function sessionCookie(session) {
  const text = cookie(SESSION, seal(session), MONTH);
  if (text.length > 4000) throw new Error("Session is too large for a cookie");
  return text;
}

const readSession = (req) => open(readCookie(req, SESSION));
const configured = () => Boolean(process.env.HEVY_CLIENT_ID && process.env.HEVY_CLIENT_SECRET);

// Used for both the first login and later refreshes.
async function requestTokens(fields) {
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      ...fields,
      client_id: process.env.HEVY_CLIENT_ID,
      client_secret: process.env.HEVY_CLIENT_SECRET,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) {
    const error = new Error("Hevy token request failed: " + r.status);
    error.status = r.status;
    throw error;
  }
  const t = await r.json();
  if (!t.access_token || !t.refresh_token) throw new Error("Hevy token response was incomplete");
  return t;
}

const toSession = (t, username) => ({
  access: t.access_token,
  refresh: t.refresh_token,
  expires: Date.now() + (t.expires_in || 3600) * 1000,
  username: t.username || username || "",
});

function redirect(res, to, cookies = []) {
  res.statusCode = 302;
  res.setHeader("Cache-Control", "no-store");
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  res.setHeader("Location", to);
  res.end();
}

function json(res, status, data, cookies = []) {
  res.statusCode = status;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  res.end(JSON.stringify(data));
}

module.exports = {
  APP_URL, REDIRECT_URI, SESSION, STATE,
  readCookie, cookie, sessionCookie, readSession, configured,
  requestTokens, toSession, redirect, json,
};

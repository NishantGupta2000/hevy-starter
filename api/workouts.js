// Returns the signed-in person's five most recent workouts. Nothing is saved.
const s = require("./_session.js");

module.exports = async (req, res) => {
  let session = s.configured() ? s.readSession(req) : null;
  if (!session) return s.json(res, 401, { error: "signed_out" });

  const signOut = () =>
    s.json(res, 401, { error: "signed_out" }, [s.cookie(s.SESSION, "", 0)]);
  let cookies = [];

  try {
    if (session.expires < Date.now() + 60000) {
      try {
        const t = await s.requestTokens({ grant_type: "refresh_token", refresh_token: session.refresh });
        session = s.toSession(t, session.username);
        cookies = [s.sessionCookie(session)];
      } catch (e) {
        if (e.status === 400 || e.status === 401) return signOut();
        throw e;
      }
    }

    const r = await fetch("https://api.hevyapp.com/v1/workouts?page=1&pageSize=5", {
      headers: { Authorization: "Bearer " + session.access },
      signal: AbortSignal.timeout(8000),
    });
    if (r.status === 401) return signOut();
    if (r.status === 403) return s.json(res, 403, { error: "permission" }, cookies);
    if (r.status === 429) return s.json(res, 429, { error: "busy" }, cookies);
    if (r.status === 404) return s.json(res, 200, { username: session.username, workouts: [] }, cookies);
    if (!r.ok) throw new Error("Hevy workouts request failed: " + r.status);

    const data = await r.json();
    const workouts = (data.workouts || []).map((w) => ({
      title: w.title,
      start: w.start_time,
      exercises: (w.exercises || []).map((x) => ({ title: x.title, sets: (x.sets || []).length })),
    }));
    s.json(res, 200, { username: session.username, workouts }, cookies);
  } catch (e) {
    console.error(e.message);
    s.json(res, 502, { error: "hevy" }, cookies);
  }
};

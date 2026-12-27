// Returns one page of the signed-in person's workouts. Nothing is saved here.
const s = require("./_session.js");

module.exports = async (req, res) => {
  let session = s.configured() ? s.readSession(req) : null;
  if (!session) return s.json(res, 401, { error: "signed_out" });

  const signOut = () =>
    s.json(res, 401, { error: "signed_out" }, [s.cookie(s.SESSION, "", 0)]);
  let cookies = [];
  const page = Math.floor(Number(new URL(req.url, s.APP_URL).searchParams.get("page"))) || 1;
  if (page < 1 || page > 100) return s.json(res, 400, { error: "page" });

  try {
    // Each refresh token works once, so only the first page may refresh. The page loads it on its own.
    if (page === 1 && session.expires < Date.now() + 300000) {
      try {
        const t = await s.requestTokens({ grant_type: "refresh_token", refresh_token: session.refresh });
        session = s.toSession(t, session.username);
        cookies = [s.sessionCookie(session)];
      } catch (e) {
        if (e.status === 400 || e.status === 401) return signOut();
        throw e;
      }
    }

    const r = await fetch(`https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=10`, {
      headers: { Authorization: "Bearer " + session.access },
      signal: AbortSignal.timeout(8000),
    });
    if (r.status === 401) return signOut();
    if (r.status === 403) return s.json(res, 403, { error: "permission" }, cookies);
    if (r.status === 429) return s.json(res, 429, { error: "busy" }, cookies);
    if (r.status === 404) return s.json(res, 200, { username: session.username, pages: 0, workouts: [] }, cookies);
    if (!r.ok) throw new Error("Hevy workouts request failed: " + r.status);

    const data = await r.json();
    const workouts = (data.workouts || []).map((w) => ({
      title: w.title,
      start: w.start_time,
      exercises: (w.exercises || []).map((x) => ({
        id: x.exercise_template_id,
        title: x.title,
        sets: (x.sets || []).map((v) => [v.weight_kg, v.reps, v.type]),
      })),
    }));
    s.json(res, 200, { username: session.username, pages: data.page_count || 1, workouts }, cookies);
  } catch (e) {
    console.error(e.message);
    s.json(res, 502, { error: "hevy" }, cookies);
  }
};

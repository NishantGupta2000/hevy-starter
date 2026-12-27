// All cycle and strength maths. Runs in the browser, so period dates never leave the device.
(function (root) {
  const DAY = 86400000;
  const LUTEAL_DAYS = 14;
  const num = (iso) => Date.parse(iso + "T00:00:00Z") / DAY;
  const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const pad = (n) => String(n).padStart(2, "0");
  const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const variance = (a) => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };

  // A cycle is only split into phases once the next period is known, by counting back from it.
  function buildCycles(starts, today) {
    const s = [...new Set(starts)].map(num).filter((n) => n <= today).sort((a, b) => a - b);
    return s.map((start, i) => {
      const next = s[i + 1];
      const complete = next !== undefined;
      const length = complete ? next - start : today - start + 1;
      return { start, end: complete ? next - 1 : today, length, complete, usual: complete && length >= 21 && length <= 45 };
    });
  }

  function phaseOf(date, cycles, settings) {
    const i = cycles.findIndex((c) => date >= c.start && date <= c.end);
    if (i < 0) return { phase: null, cycle: -1, day: null };
    const c = cycles[i];
    const day = date - c.start + 1;
    let phase = null;
    if (day <= settings.periodDays) phase = "period";
    else if (settings.simple) phase = c.length <= 60 ? "off" : null;
    else if (c.usual) phase = day > c.length - LUTEAL_DAYS ? "luteal" : "follicular";
    return { phase, cycle: i, day };
  }

  // Best working set of each exercise in a workout.
  function liftsIn(workout) {
    const best = new Map();
    for (const x of workout.exercises) {
      if (/assisted/i.test(x.title)) continue; // the weight is help, so a higher number is not better
      for (const [weight, reps, type] of x.sets) {
        if (type === "warmup" || !reps) continue;
        const weighted = weight > 0;
        if (weighted && reps > 12) continue; // one-rep max estimates are poor at high reps
        const value = weighted ? (reps === 1 ? weight : weight * (1 + reps / 30)) : reps;
        const id = x.id + (weighted ? "" : ":reps");
        const old = best.get(id);
        if (!old || value > old.value) best.set(id, { id, title: x.title, weighted, value, weight, reps });
      }
    }
    return [...best.values()];
  }

  function trendOf(points) {
    const xs = points.map((p) => p.date), ys = points.map((p) => p.value);
    const mx = mean(xs), my = mean(ys);
    const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    const slope = sxx ? xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx : 0;
    return (x) => my + slope * (x - mx);
  }

  // Compares each phase with the rest of the cycle and only reports a gap that stands out from normal variation.
  function compare(rows, phases) {
    let strongest = null, enough = 0;
    const stats = {};
    for (const p of phases) {
      const a = rows.filter((r) => r.phase === p), b = rows.filter((r) => r.phase && r.phase !== p);
      const cycles = new Set(a.map((r) => r.cycle)).size;
      stats[p] = { n: a.length, cycles, avg: a.length ? mean(a.map((r) => r.gap)) : null };
      if (a.length < 4 || b.length < 4 || cycles < 2) continue;
      enough++;
      const va = a.map((r) => r.gap), vb = b.map((r) => r.gap);
      const diff = mean(va) - mean(vb);
      const error = Math.sqrt(variance(va) / va.length + variance(vb) / vb.length) || 0.001;
      const score = Math.abs(diff) / error;
      if (Math.abs(diff) >= 2 && score >= 2.5 && (!strongest || score > strongest.score)) strongest = { phase: p, diff, score };
    }
    const used = rows.filter((r) => r.phase);
    return {
      stats,
      status: strongest ? "clear" : enough === phases.length ? "none" : "waiting",
      phase: strongest?.phase, diff: strongest?.diff,
      n: used.length, cycles: new Set(used.map((r) => r.cycle)).size,
    };
  }

  function analyse(workouts, settings, todayIso) {
    const today = num(todayIso);
    const cycles = buildCycles(settings.starts, today);
    const phases = settings.simple ? ["period", "off"] : ["period", "follicular", "luteal"];
    const sessions = workouts
      .map((w) => { const date = num(localDate(new Date(w.start))); return { title: w.title, start: w.start, date, ...phaseOf(date, cycles, settings), lifts: liftsIn(w) }; })
      .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

    const lifts = new Map();
    const events = [];
    for (const s of sessions) for (const l of s.lifts) {
      if (!lifts.has(l.id)) lifts.set(l.id, { id: l.id, title: l.title, weighted: l.weighted, points: [], best: null, records: {} });
      const lift = lifts.get(l.id);
      const point = { ...l, date: s.date, phase: s.phase, cycle: s.cycle, session: s };
      if (s.cycle >= 0) lift.points.push(point);
      if (!lift.best || l.value > lift.best.value) lift.best = point;
      if (s.phase) {
        const old = lift.records[s.phase];
        if (!old || l.value > old.value) {
          if (old) events.push({ ...point, previous: old });
          lift.records[s.phase] = point;
        }
      }
    }

    for (const lift of lifts.values()) {
      if (lift.points.length >= 6) {
        lift.trend = trendOf(lift.points);
        for (const p of lift.points) p.gap = (p.value / lift.trend(p.date) - 1) * 100;
      }
      lift.finding = lift.trend ? compare(lift.points, phases) : { status: "waiting", stats: {}, n: lift.points.length, cycles: 0 };
    }

    const rows = [];
    for (const s of sessions) {
      const gaps = [...lifts.values()].flatMap((l) => l.points.filter((p) => p.session === s && p.gap !== undefined).map((p) => p.gap));
      if (gaps.length) rows.push({ phase: s.phase, cycle: s.cycle, gap: mean(gaps) });
    }

    const last = cycles.at(-1);
    const lastDone = cycles.map((c) => c.complete).lastIndexOf(true);
    return {
      today, cycles, phases, sessions, overall: compare(rows, phases),
      lifts: [...lifts.values()].filter((l) => l.points.length >= 2).sort((a, b) => b.points.length - a.points.length),
      now: last ? { ...phaseOf(today, cycles, settings), late: last.length > 60 } : null,
      latest: sessions.filter((s) => s.cycle >= 0).at(-1) || null,
      recap: lastDone < 0 ? null : { cycle: cycles[lastDone], records: events.filter((e) => e.cycle === lastDone) },
      events,
    };
  }

  const api = { num, iso, localDate, analyse, buildCycles, phaseOf, liftsIn, compare };
  if (typeof module !== "undefined") module.exports = api; else root.Cycle = api;
})(this);

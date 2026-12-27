// A made-up lifter for people who want to look around without connecting Hevy.
(function (root) {
  function build(todayIso, C) {
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const today = C.num(todayIso);
    const lengths = [28, 30, 27, 29, 31, 28];
    let start = today - 18;
    const starts = [start];
    for (const l of [...lengths].reverse()) starts.unshift((start -= l));
    const settings = { starts: starts.map(C.iso), periodDays: 5, simple: false, unit: "kg" };
    const cycles = C.buildCycles(settings.starts, today);
    const plans = [
      ["Lower body", [["Squat (Barbell)", 52, 0.06], ["Romanian Deadlift (Barbell)", 48, 0.055]]],
      ["Upper body", [["Bench Press (Barbell)", 32, 0.03], ["Lat Pulldown (Cable)", 36, 0.035]]],
      ["Full body", [["Squat (Barbell)", 50, 0.06], ["Bench Press (Barbell)", 31, 0.03], ["Hip Thrust (Barbell)", 70, 0.1]]],
    ];
    const workouts = [];
    let k = 0;
    for (let d = starts[0]; d <= today; d += [2, 2, 3][k % 3]) {
      const [title, moves] = plans[k++ % 3];
      const { phase } = C.phaseOf(d, cycles, settings);
      const effect = phase === "period" ? 0.945 : phase === "follicular" ? 1.01 : 0.995;
      workouts.push({
        title, start: C.iso(d) + "T12:00:00",
        exercises: moves.map(([name, base, gain]) => {
          const top = (base + gain * (d - starts[0])) * effect * (0.985 + rand() * 0.03);
          const reps = 5 + Math.floor(rand() * 4);
          const weight = Math.round((top / (1 + reps / 30)) * 1.17 / 2.5) * 2.5;
          return { id: name, title: name, sets: [[weight / 2, 8, "warmup"], [weight, reps, "normal"], [weight, reps - 1, "normal"]] };
        }),
      });
    }
    return { workouts, settings };
  }
  if (typeof module !== "undefined") module.exports = build; else root.sampleData = build;
})(this);

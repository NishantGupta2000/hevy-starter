import { describe, expect, it } from "vitest";
import { findRecords } from "./records";
import { buildExercise, buildLift, buildSet, buildWorkout } from "./testWorkouts";
import type { WorkoutSet } from "./types";

type NewSet = Omit<WorkoutSet, "index">;

/** Records from the last of several daily workouts that each contain one exercise. */
function recordsInLastWorkout(sessions: NewSet[][], exerciseTitle = "Squat") {
  const workouts = sessions.map((sets, day) =>
    buildWorkout(new Date(2026, 0, day + 1), [buildExercise(exerciseTitle, sets)]),
  );
  return findRecords(workouts).get(workouts.at(-1)!.id)!.map(({ kind, setIndex }) => `${kind} on set ${setIndex}`);
}

describe("findRecords", () => {
  it.each<{ name: string; sessions: NewSet[][]; expected: string[] }>([
    { name: "gives none for the first workout with a lift", sessions: [[buildLift(50, 10)]], expected: [] },
    { name: "gives none for a tie", sessions: [[buildLift(50, 10)], [buildLift(50, 10)]], expected: [] },
    {
      name: "gives both kinds when everything goes up",
      sessions: [[buildLift(50, 10)], [buildLift(55, 10)]],
      expected: ["weight on set 0", "setVolume on set 0"],
    },
    {
      name: "gives weight only for a heavier set with far fewer reps",
      sessions: [[buildLift(50, 10)], [buildLift(52.5, 1)]],
      expected: ["weight on set 0"],
    },
    {
      name: "gives volume only for more reps at the same weight",
      sessions: [[buildLift(50, 10)], [buildLift(50, 11)]],
      expected: ["setVolume on set 0"],
    },
    {
      name: "gives each kind to the best set only, and to the first of equal sets",
      sessions: [[buildLift(50, 10)], [buildLift(55, 10), buildLift(60, 10), buildLift(60, 10)]],
      expected: ["weight on set 1", "setVolume on set 1"],
    },
    {
      name: "ignores a heavy warm-up",
      sessions: [[buildLift(50, 10)], [buildLift(80, 10, "warmup"), buildLift(50, 10)]],
      expected: [],
    },
    {
      name: "does not let an old warm-up block a record",
      sessions: [[buildLift(80, 10, "warmup"), buildLift(50, 10)], [buildLift(55, 1)]],
      expected: ["weight on set 0"],
    },
    {
      name: "compares with the best ever, not the last workout",
      sessions: [[buildLift(60, 10)], [buildLift(40, 10)], [buildLift(50, 10)]],
      expected: [],
    },
    {
      name: "ignores cardio, which has no weight or reps",
      sessions: [
        [buildSet({ distance_meters: 5000, duration_seconds: 1800 })],
        [buildSet({ distance_meters: 9000, duration_seconds: 4320 })],
      ],
      expected: [],
    },
  ])("$name", ({ sessions, expected }) => {
    expect(recordsInLastWorkout(sessions)).toEqual(expected);
  });

  it("gives none for assisted lifts, where more weight is easier", () => {
    expect(recordsInLastWorkout([[buildLift(20, 8)], [buildLift(40, 8)]], "Pull Up (Assisted)")).toEqual([]);
  });

  it("keeps lifts separate", () => {
    const squatDay = buildWorkout(new Date(2026, 0, 1), [buildExercise("Squat", [buildLift(50, 10)])]);
    const benchDay = buildWorkout(new Date(2026, 0, 2), [buildExercise("Bench Press", [buildLift(60, 10)])]);
    expect(findRecords([squatDay, benchDay]).get(benchDay.id)).toEqual([]);
  });

  it("works in date order when workouts arrive newest first", () => {
    const older = buildWorkout(new Date(2026, 0, 1), [buildExercise("Squat", [buildLift(50, 5)])]);
    const newer = buildWorkout(new Date(2026, 0, 2), [buildExercise("Squat", [buildLift(60, 5)])]);
    const records = findRecords([newer, older]);
    expect(records.get(older.id)).toHaveLength(0);
    expect(records.get(newer.id)).toHaveLength(2);
  });
});

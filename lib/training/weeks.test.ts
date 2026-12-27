import { describe, expect, it } from "vitest";
import { buildExercise, buildLift, buildSet, buildWorkout } from "./testWorkouts";
import { startOfWeek, weeklyVolumes, weekStreak } from "./weeks";

const december = (day: number, hour = 12) => new Date(2026, 11, day, hour);
const MONDAY_28TH = december(28);

describe("startOfWeek", () => {
  it.each([
    { day: "Sunday", date: december(27, 0), expected: december(27, 0) },
    { day: "Monday", date: december(28), expected: december(27, 0) },
    { day: "Saturday night", date: december(26, 23), expected: december(20, 0) },
  ])("goes back to Sunday from $day", ({ date, expected }) => {
    expect(startOfWeek(date)).toEqual(expected);
  });
});

describe("weekStreak", () => {
  it.each([
    { name: "no workouts", dates: [], expected: 0 },
    { name: "one workout this week", dates: [december(27)], expected: 1 },
    { name: "several workouts in one week", dates: [december(21), december(22), december(27)], expected: 2 },
    { name: "none yet this week, but one last week", dates: [december(15), december(22)], expected: 2 },
    { name: "nothing this week or last week", dates: [december(15)], expected: 0 },
    { name: "a gap ends it", dates: [december(1), december(15), december(22), december(27)], expected: 3 },
    { name: "Saturday and Sunday are different weeks", dates: [december(26), december(27)], expected: 2 },
    {
      name: "it carries across a year",
      dates: [new Date(2027, 0, 5), december(29), december(22)],
      today: new Date(2027, 0, 6),
      expected: 3,
    },
  ])("is $expected when: $name", ({ dates, today = MONDAY_28TH, expected }) => {
    expect(weekStreak(dates.map((date) => buildWorkout(date)), today)).toBe(expected);
  });

  it("carries across a year of clock changes", () => {
    const everyWeek = Array.from({ length: 60 }, (_, week) => buildWorkout(new Date(2026, 11, 27 - week * 7, 12)));
    expect(weekStreak(everyWeek, MONDAY_28TH)).toBe(60);
  });
});

describe("weeklyVolumes", () => {
  const legs = buildExercise("Squat", [buildLift(20, 10, "warmup"), buildLift(50, 10), buildLift(60, 5)]);
  const ride = buildExercise("Cycling", [buildSet({ distance_meters: 9000, duration_seconds: 4320 })]);

  it("adds up each week, oldest first, with zeros for empty weeks", () => {
    const totals = weeklyVolumes(
      [
        buildWorkout(december(27), [ride]),
        buildWorkout(december(8), [legs]),
        buildWorkout(december(7), [legs]),
      ],
      MONDAY_28TH,
      4,
    );

    expect(totals).toEqual([
      { weekStart: december(6, 0), volumeKg: 1600 },
      { weekStart: december(13, 0), volumeKg: 0 },
      { weekStart: december(20, 0), volumeKg: 0 },
      { weekStart: december(27, 0), volumeKg: 0 },
    ]);
  });

  it("leaves out workouts from before the first week", () => {
    const [week] = weeklyVolumes([buildWorkout(december(26), [legs])], MONDAY_28TH, 1);
    expect(week.volumeKg).toBe(0);
  });

  it("leaves out assisted weight", () => {
    const pullUps = buildExercise("Pull Up (Assisted)", [buildLift(30, 8)]);
    const [week] = weeklyVolumes([buildWorkout(december(27), [pullUps])], MONDAY_28TH, 1);
    expect(week.volumeKg).toBe(0);
  });
});

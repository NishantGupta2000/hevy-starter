import { workoutTotals } from "./sets";
import type { Workout } from "./types";

// Hevy's weekly chart labels its weeks by their Sundays.
const FIRST_DAY_OF_WEEK = 0;

// Calendar arithmetic, because days are not always 24 hours long where clocks change.
export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const startOfWeek = (date: Date) => addDays(date, -((date.getDay() - FIRST_DAY_OF_WEEK + 7) % 7));

export const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

const weekKey = (date: Date) => dayKey(startOfWeek(date));

/** Weeks in a row with a workout. A current week with none yet is still open, so it doesn't end the streak. */
export function weekStreak(workouts: Workout[], today: Date): number {
  const activeWeeks = new Set(workouts.map((workout) => weekKey(new Date(workout.start_time))));
  let week = startOfWeek(today);
  if (!activeWeeks.has(dayKey(week))) week = addDays(week, -7);

  let streak = 0;
  while (activeWeeks.has(dayKey(week))) {
    streak += 1;
    week = addDays(week, -7);
  }
  return streak;
}

export type WeekVolume = { weekStart: Date; volumeKg: number };

/** Oldest week first, ending with the current week. Weeks without workouts are included as zeros. */
export function weeklyVolumes(workouts: Workout[], today: Date, weekCount: number): WeekVolume[] {
  const thisWeek = startOfWeek(today);
  const weeks = Array.from({ length: weekCount }, (_, position): WeekVolume => ({
    weekStart: addDays(thisWeek, (position - weekCount + 1) * 7),
    volumeKg: 0,
  }));
  const weeksByKey = new Map(weeks.map((week) => [dayKey(week.weekStart), week]));

  for (const workout of workouts) {
    const week = weeksByKey.get(weekKey(new Date(workout.start_time)));
    if (week) week.volumeKg += workoutTotals(workout).volumeKg;
  }
  return weeks;
}

/** The days of a month, with nulls first so the 1st lands under its weekday. */
export function monthGrid(month: Date): (Date | null)[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() - FIRST_DAY_OF_WEEK + 7) % 7;
  return [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: dayCount }, (_, offset) => addDays(firstDay, offset)),
  ];
}

import type { Workout } from "./types";

export type Routine = { title: string; latestWorkout: Workout };

/** Ignores case, emoji and punctuation, so "Legs" and "legs 🦵" are the same routine. */
const titleKey = (title: string) =>
  title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() || title.trim();

/** Titles used at least twice, most recently done first. Expects workouts newest first. */
export function findRoutines(workouts: Workout[]): Routine[] {
  const workoutsByTitle = Map.groupBy(workouts, (workout) => titleKey(workout.title));
  return [...workoutsByTitle.values()]
    .filter((matching) => matching.length >= 2)
    .map(([latestWorkout]) => ({ title: latestWorkout.title, latestWorkout }));
}

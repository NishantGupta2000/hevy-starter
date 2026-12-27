import type { Exercise, Workout, WorkoutSet } from "./types";

export const SET_FIELDS = ["weight_kg", "reps", "distance_meters", "duration_seconds"] as const;
export type SetField = (typeof SET_FIELDS)[number];

export const isWarmup = (set: WorkoutSet) => set.type === "warmup";

export const countedSets = (exercise: Exercise) => exercise.sets.filter((set) => !isWarmup(set));

/** On assisted lifts the logged weight is help from the machine, so a higher number is easier. */
export const isAssisted = (exerciseTitle: string) => /\bassisted\b/i.test(exerciseTitle);

/** Hevy only shares exercise types with a permission we don't have, so this reads the logged sets. */
export function usedFields(exercise: Exercise): SetField[] {
  const fields = SET_FIELDS.filter((field) => exercise.sets.some((set) => set[field] !== null));
  return fields.length > 0 ? fields : ["reps"];
}

export const setVolume = (exerciseTitle: string, set: WorkoutSet) =>
  isAssisted(exerciseTitle) ? 0 : (set.weight_kg ?? 0) * (set.reps ?? 0);

export type WorkoutTotals = {
  durationSeconds: number;
  volumeKg: number;
  sets: number;
  distanceMeters: number;
};

export function workoutTotals(workout: Workout): WorkoutTotals {
  const totals: WorkoutTotals = {
    durationSeconds: Math.max(0, (Date.parse(workout.end_time) - Date.parse(workout.start_time)) / 1000),
    volumeKg: 0,
    sets: 0,
    distanceMeters: 0,
  };
  for (const exercise of workout.exercises) {
    for (const set of countedSets(exercise)) {
      totals.volumeKg += setVolume(exercise.title, set);
      totals.sets += 1;
      totals.distanceMeters += set.distance_meters ?? 0;
    }
  }
  return totals;
}

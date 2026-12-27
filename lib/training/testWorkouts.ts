import type { Exercise, Workout, WorkoutSet } from "./types";

export const buildSet = (overrides: Partial<WorkoutSet> = {}): Omit<WorkoutSet, "index"> => ({
  type: "normal",
  weight_kg: null,
  reps: null,
  distance_meters: null,
  duration_seconds: null,
  ...overrides,
});

export const buildLift = (weight_kg: number, reps: number, type = "normal") => buildSet({ weight_kg, reps, type });

export const buildExercise = (title: string, sets: Omit<WorkoutSet, "index">[]): Omit<Exercise, "index"> => ({
  title,
  notes: null,
  exercise_template_id: title,
  sets: sets.map((set, index) => ({ ...set, index })),
});

/** `start` is in local time, because weeks and days are counted in local time. */
export function buildWorkout(
  start: Date,
  exercises: Omit<Exercise, "index">[] = [],
): Workout {
  return {
    id: start.toISOString(),
    title: "Workout",
    description: null,
    start_time: start.toISOString(),
    end_time: new Date(start.getTime() + 3_600_000).toISOString(),
    media: [],
    exercises: exercises.map((exercise, index) => ({ ...exercise, index })),
  };
}

import { isAssisted, isWarmup, setVolume } from "./sets";
import type { Workout, WorkoutSet } from "./types";

export const RECORD_KINDS = ["weight", "setVolume"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

export type SetRecord = { kind: RecordKind; exerciseIndex: number; setIndex: number; value: number };
export type RecordsByWorkout = Map<string, SetRecord[]>;

function recordValue(kind: RecordKind, exerciseTitle: string, set: WorkoutSet): number | null {
  if (isWarmup(set) || isAssisted(exerciseTitle) || !set.weight_kg || !set.reps) return null;
  return kind === "weight" ? set.weight_kg : setVolume(exerciseTitle, set);
}

// Stops rounding in decimal weights from turning a tie into a record.
const TIE_MARGIN = 1e-6;

/**
 * Each kind goes to at most one set per lift per workout, and only for beating an earlier workout.
 * The first workout with a lift sets the mark to beat.
 */
export function findRecords(workouts: Workout[]): RecordsByWorkout {
  const recordsByWorkout: RecordsByWorkout = new Map();
  const bestSoFar = new Map<string, number>();
  const oldestFirst = [...workouts].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time));

  for (const workout of oldestFirst) {
    const bestToday = new Map<string, SetRecord>();
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) {
        for (const kind of RECORD_KINDS) {
          const value = recordValue(kind, exercise.title, set);
          if (value === null) continue;
          const key = `${exercise.exercise_template_id}:${kind}`;
          const current = bestToday.get(key);
          if (!current || value > current.value + TIE_MARGIN) {
            bestToday.set(key, { kind, exerciseIndex: exercise.index, setIndex: set.index, value });
          }
        }
      }
    }

    const records: SetRecord[] = [];
    for (const [key, candidate] of bestToday) {
      const previous = bestSoFar.get(key);
      if (previous !== undefined && candidate.value > previous + TIE_MARGIN) records.push(candidate);
      bestSoFar.set(key, Math.max(previous ?? 0, candidate.value));
    }
    recordsByWorkout.set(workout.id, records);
  }
  return recordsByWorkout;
}

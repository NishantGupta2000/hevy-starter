"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "../../../components/icons";
import { NotFound } from "../../../components/NotFound";
import { roundButton, Screen, SubHeader } from "../../../components/Screen";
import { SetLabel } from "../../../components/SetLabel";
import { useTraining } from "../../../components/TrainingProvider";
import { Stat } from "../../../components/WorkoutStats";
import { formatKg, formatSet } from "../../../lib/format";
import { isWarmup, setVolume, usedFields, type SetField } from "../../../lib/training/sets";
import type { Exercise, Workout, WorkoutSet } from "../../../lib/training/types";

/** How each field is shown and typed. `scale` turns Hevy's unit into the one in the table. */
const COLUMNS: Record<SetField, { label: string; name: string; scale: number }> = {
  weight_kg: { label: "KG", name: "kilograms", scale: 1 },
  reps: { label: "REPS", name: "reps", scale: 1 },
  distance_meters: { label: "KM", name: "kilometres", scale: 1000 },
  duration_seconds: { label: "MIN", name: "minutes", scale: 60 },
};

type PracticeSet = { typed: Partial<Record<SetField, string>>; isDone: boolean };
type PracticeSets = Record<string, PracticeSet>;

const practiceKey = (exercise: Exercise, set: WorkoutSet) => `${exercise.index}:${set.index}`;

const toTyped = (value: number | null, field: SetField) =>
  value === null ? "" : String(Number((value / COLUMNS[field].scale).toFixed(2)));

const fromLastTime = (workout: Workout): PracticeSets =>
  Object.fromEntries(
    workout.exercises.flatMap((exercise) =>
      exercise.sets.map((set) => [
        practiceKey(exercise, set),
        {
          typed: Object.fromEntries(usedFields(exercise).map((field) => [field, toTyped(set[field], field)])),
          isDone: false,
        },
      ]),
    ),
  );

/** Accepts a decimal comma, which some phone keyboards type. */
const toNumber = (typed = "") => Number(typed.replace(",", ".")) || 0;

function doneTotals(workout: Workout, practice: PracticeSets) {
  let volumeKg = 0;
  let sets = 0;
  for (const exercise of workout.exercises) {
    for (const set of exercise.sets) {
      const { typed, isDone } = practice[practiceKey(exercise, set)];
      if (!isDone || isWarmup(set)) continue;
      sets += 1;
      const lifted = { ...set, weight_kg: toNumber(typed.weight_kg), reps: toNumber(typed.reps) };
      volumeKg += setVolume(exercise.title, lifted);
    }
  }
  return { volumeKg, sets };
}

type ExerciseTableProps = {
  exercise: Exercise;
  practice: PracticeSets;
  onChange: (key: string, next: PracticeSet) => void;
};

function ExerciseTable({ exercise, practice, onChange }: ExerciseTableProps) {
  const fields = usedFields(exercise);
  return (
    <section>
      <h2 className="px-4 text-lg font-medium text-accent">{exercise.title}</h2>
      <table className="mt-2 w-full table-fixed text-center">
        <thead className="text-xs text-muted">
          <tr className="h-8">
            <th scope="col" className="w-13 font-normal">SET</th>
            <th scope="col" className="font-normal">PREVIOUS</th>
            {fields.map((field) => (
              <th key={field} scope="col" className="w-20 font-normal">{COLUMNS[field].label}</th>
            ))}
            <th scope="col" className="w-15"><CheckIcon className="mx-auto size-4" /><span className="sr-only">Done</span></th>
          </tr>
        </thead>
        <tbody>
          {exercise.sets.map((set, position) => {
            const key = practiceKey(exercise, set);
            const current = practice[key];
            return (
              <tr key={key} className={`h-12 ${current.isDone ? "bg-done-row" : ""}`}>
                <td><SetLabel sets={exercise.sets} position={position} /></td>
                <td className="truncate text-sm text-muted">{formatSet(set)}</td>
                {fields.map((field) => (
                  <td key={field} className="px-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={`${exercise.title}, row ${position + 1}, ${COLUMNS[field].name}`}
                      value={current.typed[field]}
                      onFocus={(event) => event.target.select()}
                      onChange={(event) =>
                        onChange(key, { ...current, typed: { ...current.typed, [field]: event.target.value } })
                      }
                      className={`h-9 w-full rounded-lg border text-center outline-none focus:border-accent ${
                        current.isDone ? "border-transparent font-medium" : "border-line text-muted"
                      }`}
                    />
                  </td>
                ))}
                <td>
                  <button
                    type="button"
                    aria-pressed={current.isDone}
                    aria-label={`${exercise.title}, row ${position + 1}, done`}
                    onClick={() => onChange(key, { ...current, isDone: !current.isDone })}
                    className={`mx-auto grid size-9 place-items-center rounded-lg ${
                      current.isDone ? "bg-done" : "bg-control text-muted"
                    }`}
                  >
                    <CheckIcon className="size-5" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function PracticeLog({ workout }: { workout: Workout }) {
  const [practice, setPractice] = useState(() => fromLastTime(workout));
  const { volumeKg, sets } = doneTotals(workout, practice);

  return (
    <Screen>
      <SubHeader
        title="Log Workout"
        left={<Link href="/start" aria-label="Close" className={roundButton}><ChevronDownIcon /></Link>}
        right={<Link href="/start" className="rounded-full bg-accent px-4 py-2 font-medium">Finish</Link>}
      />
      <main className="space-y-6 pb-10">
        <p className="bg-card px-4 py-2 text-sm">Practice only. Nothing is saved or sent to Hevy.</p>
        <div className="space-y-3 border-b border-line px-4 pb-4">
          <p className="text-xl font-semibold">{workout.title}</p>
          <dl className="flex gap-8">
            <Stat label="Volume">{formatKg(volumeKg)}</Stat>
            <Stat label="Sets">{sets}</Stat>
          </dl>
        </div>
        {workout.exercises.map((exercise) => (
          <ExerciseTable
            key={exercise.index}
            exercise={exercise}
            practice={practice}
            onChange={(key, next) => setPractice((current) => ({ ...current, [key]: next }))}
          />
        ))}
      </main>
    </Screen>
  );
}

export default function LogWorkoutScreen() {
  const { workoutId } = useParams<{ workoutId: string }>();
  const workout = useTraining().workouts.find(({ id }) => id === workoutId);
  return workout ? <PracticeLog workout={workout} /> : <NotFound />;
}

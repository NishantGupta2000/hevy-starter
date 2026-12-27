import Link from "next/link";
import { formatDay } from "../lib/format";
import { countedSets } from "../lib/training/sets";
import type { Workout } from "../lib/training/types";
import { DumbbellIcon } from "./icons";
import { WorkoutMedia } from "./WorkoutMedia";
import { WorkoutStats } from "./WorkoutStats";

const EXERCISES_SHOWN = 3;

export function WorkoutCard({ workout, recordCount }: { workout: Workout; recordCount: number }) {
  const hiddenCount = workout.exercises.length - EXERCISES_SHOWN;
  return (
    <article>
      <Link href={`/workouts/${workout.id}`} className="block space-y-3 rounded-2xl bg-card p-4">
        <div>
          <p className="text-sm text-muted">{formatDay(new Date(workout.start_time))}</p>
          <h2 className="text-lg font-semibold">{workout.title}</h2>
          {workout.description && <p className="line-clamp-3 whitespace-pre-line">{workout.description}</p>}
        </div>
        <WorkoutStats workout={workout} recordCount={recordCount} />
        <div className="-mx-4"><WorkoutMedia workout={workout} /></div>
        <ul className="space-y-2 border-t border-line pt-3">
          {workout.exercises.slice(0, EXERCISES_SHOWN).map((exercise) => {
            const setCount = countedSets(exercise).length;
            return (
              <li key={exercise.index} className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-control text-muted">
                  <DumbbellIcon className="size-5" />
                </span>
                {setCount} {setCount === 1 ? "set" : "sets"} {exercise.title}
              </li>
            );
          })}
        </ul>
        {hiddenCount > 0 && (
          <p className="text-center text-sm text-muted">
            See {hiddenCount} more {hiddenCount === 1 ? "exercise" : "exercises"}
          </p>
        )}
      </Link>
    </article>
  );
}

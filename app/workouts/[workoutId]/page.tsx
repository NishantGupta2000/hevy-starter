"use client";

import { useParams } from "next/navigation";
import { BackButton } from "../../../components/BackButton";
import { TrophyIcon } from "../../../components/icons";
import { NotFound } from "../../../components/NotFound";
import { Screen, SubHeader } from "../../../components/Screen";
import { SetLabel } from "../../../components/SetLabel";
import { useTraining } from "../../../components/TrainingProvider";
import { WorkoutMedia } from "../../../components/WorkoutMedia";
import { WorkoutStats } from "../../../components/WorkoutStats";
import { formatDayAndTime, formatSet } from "../../../lib/format";
import type { RecordKind, SetRecord } from "../../../lib/training/records";
import type { Exercise } from "../../../lib/training/types";

const RECORD_NAMES: Record<RecordKind, string> = { weight: "Weight", setVolume: "Volume" };

const ExerciseSets = ({ exercise, records }: { exercise: Exercise; records: SetRecord[] }) => (
  <section>
    <h2 className="px-4 text-lg font-medium text-accent">{exercise.title}</h2>
    {exercise.notes && <p className="px-4 text-sm whitespace-pre-line text-muted">{exercise.notes}</p>}
    <ol className="mt-2">
      {exercise.sets.map((set, position) => (
        <li key={set.index} className="flex min-h-12 items-center gap-4 px-4 py-2 even:bg-card">
          <span className="w-8 text-center"><SetLabel sets={exercise.sets} position={position} /></span>
          <div>
            {formatSet(set)}
            <div className="flex gap-3 text-sm">
              {records
                .filter((record) => record.setIndex === set.index)
                .map(({ kind }) => (
                  <span key={kind} className="flex items-center gap-1"><TrophyIcon />{RECORD_NAMES[kind]}</span>
                ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default function WorkoutDetailScreen() {
  const { workoutId } = useParams<{ workoutId: string }>();
  const { workouts, recordsByWorkout } = useTraining();
  const workout = workouts.find(({ id }) => id === workoutId);
  if (!workout) return <NotFound />;
  const records = recordsByWorkout.get(workout.id) ?? [];

  return (
    <Screen>
      <SubHeader
        title="Workout Detail"
        left={<BackButton />}
      />
      <main className="space-y-6 pb-28">
        <div className="space-y-3 border-b border-line px-4 pb-4">
          <div>
            <p className="text-sm text-muted">{formatDayAndTime(new Date(workout.start_time))}</p>
            <p className="text-xl font-semibold">{workout.title}</p>
            {workout.description && <p className="mt-1 whitespace-pre-line">{workout.description}</p>}
          </div>
          <WorkoutStats workout={workout} recordCount={records.length} showSets />
        </div>
        <WorkoutMedia workout={workout} canPlayVideos />
        {workout.exercises.map((exercise) => (
          <ExerciseSets
            key={exercise.index}
            exercise={exercise}
            records={records.filter((record) => record.exerciseIndex === exercise.index)}
          />
        ))}
      </main>
    </Screen>
  );
}

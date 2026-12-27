"use client";

import Link from "next/link";
import { Screen, TabHeader } from "../../components/Screen";
import { useTraining } from "../../components/TrainingProvider";
import { findRoutines } from "../../lib/training/routines";

export default function StartScreen() {
  const routines = findRoutines(useTraining().workouts);
  return (
    <Screen>
      <TabHeader title="Workout" />
      <main className="space-y-4 px-4 pb-28">
        <p className="text-sm text-muted">
          {routines.length > 0 ? "From workouts you have done more than once" : "Workouts you repeat will show here."}
        </p>
        {routines.map(({ title, latestWorkout }) => (
          <section key={latestWorkout.id} className="rounded-2xl bg-card p-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="line-clamp-2 text-muted">
              {latestWorkout.exercises.map((exercise) => exercise.title).join(", ")}
            </p>
            <Link
              href={`/start/${latestWorkout.id}`}
              aria-label={`Start Routine: ${title}`}
              className="mt-3 block rounded-xl bg-accent py-2.5 text-center font-medium"
            >
              Start Routine
            </Link>
          </section>
        ))}
      </main>
    </Screen>
  );
}

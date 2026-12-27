"use client";

import { Screen, TabHeader } from "../components/Screen";
import { useTraining } from "../components/TrainingProvider";
import { WorkoutCard } from "../components/WorkoutCard";

export default function HomeScreen() {
  const { workouts, recordsByWorkout } = useTraining();
  return (
    <Screen>
      <TabHeader title="Home" />
      <main className="space-y-4 px-4 pb-28">
        {workouts.length === 0 && <p className="text-muted">Workouts you log in Hevy will show here.</p>}
        {workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            recordCount={recordsByWorkout.get(workout.id)?.length ?? 0}
          />
        ))}
      </main>
    </Screen>
  );
}

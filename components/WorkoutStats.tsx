import type { ReactNode } from "react";
import { formatKg, formatKm, formatMinutes } from "../lib/format";
import { workoutTotals } from "../lib/training/sets";
import type { Workout } from "../lib/training/types";
import { TrophyIcon } from "./icons";

export const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="flex items-center gap-1.5">{children}</dd>
  </div>
);

type WorkoutStatsProps = { workout: Workout; recordCount: number; showSets?: boolean };

export function WorkoutStats({ workout, recordCount, showSets = false }: WorkoutStatsProps) {
  const { durationSeconds, volumeKg, distanceMeters, sets } = workoutTotals(workout);
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      <Stat label="Time">{formatMinutes(durationSeconds)}</Stat>
      {volumeKg > 0 && <Stat label="Volume">{formatKg(volumeKg)}</Stat>}
      {distanceMeters > 0 && <Stat label="Distance">{formatKm(distanceMeters)}</Stat>}
      {showSets && <Stat label="Sets">{sets}</Stat>}
      {recordCount > 0 && <Stat label="Records"><TrophyIcon />{recordCount}</Stat>}
    </dl>
  );
}

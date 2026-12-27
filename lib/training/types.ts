/** Field names match Hevy's API. */
export type WorkoutSet = {
  index: number;
  type: string;
  weight_kg: number | null;
  reps: number | null;
  distance_meters: number | null;
  duration_seconds: number | null;
};

export type Exercise = {
  index: number;
  title: string;
  notes: string | null;
  exercise_template_id: string;
  sets: WorkoutSet[];
};

export type Media = { type: "image" | "video"; url: string; thumbnail_url?: string };

export type Workout = {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  media: Media[];
  exercises: Exercise[];
};

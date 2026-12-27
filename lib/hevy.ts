import { requireSetting } from "./settings";
import type { Workout } from "./training/types";

const API_URL = "https://api.hevyapp.com";
const TOKEN_URL = "https://hevy.com/api/token";
const PAGE_SIZE = 10;
const PAGES_AT_ONCE = 8;
const TIMEOUT_MS = 15_000;

type WorkoutPage = { workouts: Workout[] };

export class HevyError extends Error {
  constructor(readonly request: string, readonly status: number) {
    super(`Hevy answered ${status} to ${request}`);
  }
}

type Login = { accessToken: string; expiresIn: number; username: string; profilePicture: string };

export async function exchangeCode(code: string): Promise<Login> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: requireSetting("HEVY_CLIENT_ID"),
      client_secret: requireSetting("HEVY_CLIENT_SECRET"),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new HevyError("the login code exchange", response.status);

  const tokens = await response.json();
  if (!tokens.access_token || !tokens.expires_in) throw new Error("Hevy's login reply had no access token");
  return {
    accessToken: tokens.access_token,
    expiresIn: tokens.expires_in,
    username: tokens.username ?? "",
    profilePicture: tokens.profile_pic ?? "",
  };
}

async function get<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(API_URL + path, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new HevyError(path, response.status);
  return response.json();
}

const getPage = (page: number, accessToken: string) =>
  get<WorkoutPage>(`/v1/workouts?page=${page}&pageSize=${PAGE_SIZE}`, accessToken);

/** Keeps only what the screens use, so other details never reach the browser. */
const pickUsedFields = (workout: Workout): Workout => ({
  id: workout.id,
  title: workout.title,
  description: workout.description,
  start_time: workout.start_time,
  end_time: workout.end_time,
  media: (workout.media ?? []).map(({ type, url, thumbnail_url }) => ({ type, url, thumbnail_url })),
  exercises: workout.exercises.map((exercise) => ({
    index: exercise.index,
    title: exercise.title,
    notes: exercise.notes,
    exercise_template_id: exercise.exercise_template_id,
    sets: exercise.sets.map((set) => ({
      index: set.index,
      type: set.type,
      weight_kg: set.weight_kg,
      reps: set.reps,
      distance_meters: set.distance_meters,
      duration_seconds: set.duration_seconds,
    })),
  })),
});

/** Newest first. */
export async function getAllWorkouts(accessToken: string): Promise<Workout[]> {
  const { workout_count: total } = await get<{ workout_count: number }>("/v1/workouts/count", accessToken);
  const pageCount = Math.ceil(total / PAGE_SIZE);

  const workouts: Workout[] = [];
  for (let start = 1; start <= pageCount; start += PAGES_AT_ONCE) {
    const batchSize = Math.min(PAGES_AT_ONCE, pageCount - start + 1);
    const pages = await Promise.all(
      Array.from({ length: batchSize }, (_, offset) => getPage(start + offset, accessToken)),
    );
    workouts.push(...pages.flatMap((page) => page.workouts.map(pickUsedFields)));
  }
  if (workouts.length !== total) console.warn(`Hevy counts ${total} workouts but sent ${workouts.length}`);

  return workouts.sort((a, b) => Date.parse(b.start_time) - Date.parse(a.start_time));
}

import type { WorkoutSet } from "./training/types";
import { addDays, dayKey } from "./training/weeks";

const LOCALE = "en-GB";

export const formatNumber = (value: number) => value.toLocaleString(LOCALE, { maximumFractionDigits: 2 });
export const formatKg = (kilograms: number) => `${formatNumber(kilograms)} kg`;
export const formatKm = (meters: number) => `${formatNumber(meters / 1000)} km`;

/** Shows seconds only under an hour, and only when there are some. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const parts = [
    hours > 0 && `${hours}h`,
    minutes > 0 && `${minutes}min`,
    hours === 0 && seconds % 60 > 0 && `${seconds % 60}s`,
  ].filter(Boolean);
  return parts.join(" ") || "0min";
}

export const formatMinutes = (seconds: number) => formatDuration(Math.floor(seconds / 60) * 60);

export function formatSet({ weight_kg, reps, distance_meters, duration_seconds }: WorkoutSet): string {
  const lift =
    weight_kg !== null && reps !== null
      ? `${formatKg(weight_kg)} x ${reps}`
      : weight_kg !== null
        ? formatKg(weight_kg)
        : reps !== null && `${reps} reps`;
  const parts = [
    lift,
    distance_meters !== null && formatKm(distance_meters),
    duration_seconds !== null && formatDuration(duration_seconds),
  ].filter(Boolean);
  return parts.join(", ") || "-";
}

export const formatShortDate = (date: Date) => date.toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
export const formatMonth = (date: Date) => date.toLocaleDateString(LOCALE, { month: "long", year: "numeric" });

export function formatDay(date: Date, today = new Date()): string {
  if (dayKey(date) === dayKey(today)) return "Today";
  if (dayKey(date) === dayKey(addDays(today, -1))) return "Yesterday";
  return date.toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "short", year: "numeric" });
}

export const formatDayAndTime = (date: Date) =>
  `${formatDay(date)} at ${date.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" })}`;

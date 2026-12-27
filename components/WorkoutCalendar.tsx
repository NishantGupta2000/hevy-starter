"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDay, formatMonth } from "../lib/format";
import type { Workout } from "../lib/training/types";
import { dayKey, monthGrid, weekStreak } from "../lib/training/weeks";
import { ChevronLeftIcon, ChevronRightIcon, FlameIcon } from "./icons";
import { roundButton } from "./Screen";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const monthStart = (date: Date, monthsLater = 0) => new Date(date.getFullYear(), date.getMonth() + monthsLater, 1);

/** Expects workouts newest first. A day with several workouts opens the latest one. */
export function WorkoutCalendar({ workouts, today }: { workouts: Workout[]; today: Date }) {
  const [month, setMonth] = useState(() => monthStart(today));
  const workoutsByDay = Map.groupBy(workouts, (workout) => dayKey(new Date(workout.start_time)));
  const oldest = workouts.at(-1);
  const firstMonth = monthStart(oldest ? new Date(oldest.start_time) : today);
  const streak = weekStreak(workouts, today);

  return (
    <section className="rounded-2xl bg-card p-4">
      <p className="flex items-center justify-center gap-2 border-b border-line pb-3 font-medium">
        <FlameIcon />{streak} week streak
      </p>
      <div className="flex items-center justify-between py-3">
        <button
          type="button"
          aria-label="Previous month"
          disabled={month <= firstMonth}
          onClick={() => setMonth(monthStart(month, -1))}
          className={`${roundButton} disabled:opacity-30`}
        >
          <ChevronLeftIcon />
        </button>
        <h2 className="font-semibold" aria-live="polite">{formatMonth(month)}</h2>
        <button
          type="button"
          aria-label="Next month"
          disabled={month >= monthStart(today)}
          onClick={() => setMonth(monthStart(month, 1))}
          className={`${roundButton} disabled:opacity-30`}
        >
          <ChevronRightIcon />
        </button>
      </div>
      <div className="grid grid-cols-7 justify-items-center gap-y-1 text-center">
        {WEEKDAYS.map((weekday) => <span key={weekday} className="pb-1 text-xs text-muted">{weekday}</span>)}
        {monthGrid(month).map((day, position) => {
          if (!day) return <span key={`blank-${position}`} />;
          const latestWorkout = workoutsByDay.get(dayKey(day))?.[0];
          const isToday = dayKey(day) === dayKey(today);
          return latestWorkout ? (
            <Link
              key={dayKey(day)}
              href={`/workouts/${latestWorkout.id}`}
              aria-label={`${formatDay(day, today)}: ${latestWorkout.title}`}
              className="grid size-10 place-items-center rounded-full bg-accent font-medium"
            >
              {day.getDate()}
            </Link>
          ) : (
            <span key={dayKey(day)} className={`grid size-10 place-items-center ${isToday ? "text-accent" : ""}`}>
              {day.getDate()}
            </span>
          );
        })}
      </div>
    </section>
  );
}

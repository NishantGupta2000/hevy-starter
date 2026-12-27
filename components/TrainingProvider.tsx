"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { WorkoutsReply } from "../app/api/workouts/route";
import { findRecords, type RecordsByWorkout } from "../lib/training/records";
import { LoadError, Loading, LoginScreen } from "./EntryScreens";

type LoadResult = ({ status: "ready" } & WorkoutsReply) | { status: "loggedOut" } | { status: "error"; message: string };
type Training = WorkoutsReply & { recordsByWorkout: RecordsByWorkout };

const TrainingContext = createContext<Training | null>(null);

export function useTraining(): Training {
  const training = useContext(TrainingContext);
  if (!training) throw new Error("useTraining needs TrainingProvider");
  return training;
}

async function loadWorkouts(): Promise<LoadResult> {
  try {
    const response = await fetch("/api/workouts");
    if (response.status === 401) return { status: "loggedOut" };
    const reply = await response.json();
    return response.ok ? { status: "ready", ...reply } : { status: "error", message: reply.message };
  } catch {
    return { status: "error", message: "Could not reach the app's server" };
  }
}

// Kept outside the component because React runs effects twice in development.
let visitLoad: Promise<LoadResult> | null = null;

/** Loads all workouts once per visit and holds back every screen until they are here. */
export function TrainingProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<LoadResult | null>(null);

  const load = () => {
    visitLoad ??= loadWorkouts();
    visitLoad.then(setResult);
  };
  useEffect(load, []);

  const retry = () => {
    visitLoad = null;
    setResult(null);
    load();
  };

  const training = useMemo(
    () => (result?.status === "ready" ? { ...result, recordsByWorkout: findRecords(result.workouts) } : null),
    [result],
  );

  if (training) return <TrainingContext value={training}>{children}</TrainingContext>;
  if (result?.status === "loggedOut") return <LoginScreen />;
  if (result?.status === "error") return <LoadError message={result.message} onRetry={retry} />;
  return <Loading />;
}

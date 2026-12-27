import type { ReactNode } from "react";
import { APP_NAME } from "../lib/app";
import { IndependenceNote } from "./IndependenceNote";

const primaryButton = "block w-full rounded-xl bg-accent py-3 text-center font-medium";

const Centred = ({ children }: { children: ReactNode }) => (
  <main className="flex min-h-dvh flex-col justify-center gap-6 px-6 text-center">{children}</main>
);

export const LoginScreen = () => (
  <Centred>
    <h1 className="text-3xl font-bold">{APP_NAME}</h1>
    <p className="text-muted">See the workouts you logged in Hevy.</p>
    {/* A plain link, because next/link could prefetch the login route. */}
    <a href="/login" className={primaryButton}>Log in with Hevy</a>
    <IndependenceNote />
  </Centred>
);

export const Loading = () => (
  <Centred>
    <div role="status" className="flex flex-col items-center gap-4 text-muted">
      <span className="size-8 animate-spin rounded-full border-3 border-control border-t-accent motion-reduce:animate-none" />
      Loading your workouts
    </div>
  </Centred>
);

export const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <Centred>
    <div role="alert">
      <h1 className="text-xl font-semibold">Your workouts didn&apos;t load</h1>
      <p className="mt-2 text-muted">{message}</p>
    </div>
    <button type="button" onClick={onRetry} className={primaryButton}>Try again</button>
  </Centred>
);

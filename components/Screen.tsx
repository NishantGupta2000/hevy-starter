import type { ReactNode } from "react";

const bar = "sticky top-0 z-10 flex h-16 items-center bg-black/85 px-4 backdrop-blur-md";
export const roundButton = "grid size-10 shrink-0 place-items-center rounded-full bg-control";

export const TabHeader = ({ title }: { title: string }) => (
  <header className={bar}>
    <h1 className="truncate text-2xl font-semibold">{title}</h1>
  </header>
);

export const SubHeader = ({ title, left, right }: { title: string; left: ReactNode; right?: ReactNode }) => (
  <header className={`${bar} gap-3`}>
    {left}
    <h1 className="flex-1 truncate">{title}</h1>
    {right}
  </header>
);

/** One wrapping element, so Next.js can tell when a new screen opens part-scrolled and move it to the top. */
export const Screen = ({ children }: { children: ReactNode }) => <div>{children}</div>;

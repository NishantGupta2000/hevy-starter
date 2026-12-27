"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DumbbellIcon, HomeIcon, PersonIcon } from "./icons";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon, isActive: (path: string) => path === "/" || path.startsWith("/workouts/") },
  { href: "/start", label: "Workout", Icon: DumbbellIcon, isActive: (path: string) => path === "/start" },
  { href: "/profile", label: "Profile", Icon: PersonIcon, isActive: (path: string) => path === "/profile" },
];

export function BottomBar() {
  const path = usePathname();
  const isLoggingWorkout = path.startsWith("/start/");
  if (isLoggingWorkout) return null;

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex w-72 -translate-x-1/2 rounded-full border border-white/15 bg-card/90 p-1 backdrop-blur-md"
    >
      {TABS.map(({ href, label, Icon, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(path) ? "page" : undefined}
          className="flex flex-1 flex-col items-center rounded-full py-1.5 text-xs aria-[current]:bg-black/60 aria-[current]:text-accent"
        >
          <Icon />
          {label}
        </Link>
      ))}
    </nav>
  );
}

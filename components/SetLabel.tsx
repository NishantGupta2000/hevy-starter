import type { WorkoutSet } from "../lib/training/types";

const SPECIAL_SETS: Record<string, { letter: string; name: string; colour: string }> = {
  warmup: { letter: "W", name: "Warm-up set", colour: "text-trophy" },
  dropset: { letter: "D", name: "Drop set", colour: "text-accent" },
  failure: { letter: "F", name: "Failure set", colour: "text-red-400" },
};

/** A letter for special sets, otherwise the set's number. Warm-ups don't use up a number. */
export function SetLabel({ sets, position }: { sets: WorkoutSet[]; position: number }) {
  const special = SPECIAL_SETS[sets[position].type];
  if (special) {
    return <abbr title={special.name} className={`font-semibold no-underline ${special.colour}`}>{special.letter}</abbr>;
  }
  const number = sets.slice(0, position + 1).filter((set) => set.type !== "warmup").length;
  return <span className="font-semibold">{number}</span>;
}

"use client";

import { useState } from "react";
import { formatKg, formatNumber, formatShortDate } from "../lib/format";
import type { WeekVolume } from "../lib/training/weeks";

const GRID_STEPS = 3;

/** The smallest round number that fits the tallest bar in three grid steps. */
function gridStep(highest: number): number {
  const roughStep = Math.max(highest, 1) / GRID_STEPS;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  return [1, 2, 2.5, 5, 10].map((multiple) => multiple * magnitude).find((step) => step >= roughStep)!;
}

/** Expects the current week last. Tapping or hovering over a bar shows that week's total. */
export function WeeklyVolumeChart({ weeks }: { weeks: WeekVolume[] }) {
  const currentWeek = weeks.length - 1;
  const [selected, setSelected] = useState(currentWeek);
  const step = gridStep(Math.max(...weeks.map((week) => week.volumeKg)));
  const top = step * GRID_STEPS;
  const weekName = (position: number) =>
    position === currentWeek ? "this week" : `week of ${formatShortDate(weeks[position].weekStart)}`;

  return (
    <section>
      <h2 className="mb-3">
        <span className="text-lg font-semibold">{formatKg(weeks[selected].volumeKg)}</span>{" "}
        <span className="text-muted">{weekName(selected)}</span>
      </h2>
      <div className="flex gap-2">
        <div aria-hidden className="flex h-36 flex-col-reverse justify-between text-right text-[11px] leading-none text-muted">
          {Array.from({ length: GRID_STEPS + 1 }, (_, line) => <span key={line}>{formatNumber(line * step)} kg</span>)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative my-[5px] h-[134px]">
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
              {Array.from({ length: GRID_STEPS + 1 }, (_, line) => <div key={line} className="border-t border-line" />)}
            </div>
            <div className="absolute inset-0 flex" onMouseLeave={() => setSelected(currentWeek)}>
              {weeks.map((week, position) => (
                <button
                  key={week.weekStart.getTime()}
                  type="button"
                  aria-label={`${weekName(position)}: ${formatKg(week.volumeKg)}`}
                  onClick={() => setSelected(position)}
                  onMouseEnter={() => setSelected(position)}
                  className="flex h-full flex-1 items-end px-[3px]"
                >
                  <span
                    style={{ height: `${(week.volumeKg / top) * 100}%` }}
                    className={`w-full rounded-t bg-accent ${
                      selected === position || selected === currentWeek ? "" : "opacity-50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div aria-hidden className="mt-1 grid grid-cols-6 text-[11px] text-muted">
            {weeks.filter((_, position) => position % 2 === 0).map((week) => (
              <span key={week.weekStart.getTime()} className="whitespace-nowrap">{formatShortDate(week.weekStart)}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

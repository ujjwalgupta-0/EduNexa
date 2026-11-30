"use client";

import { useMemo, useState } from "react";

const ranges = [
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "Year", days: 365 },
];

export default function LearningActivityHeatmap({ days }) {
  const [range, setRange] = useState(30);
  const visibleDays = useMemo(() => days.slice(-range), [days, range]);
  const activeDays = visibleDays.filter((day) => day.count > 0).length;
  const activityCount = visibleDays.reduce((total, day) => total + day.count, 0);
  const activeSet = new Set(days.filter((day) => day.count > 0).map((day) => day.day));
  let streak = 0;
  const today = new Date(`${days.at(-1)?.day || new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  if (!activeSet.has(today.toISOString().slice(0, 10))) today.setUTCDate(today.getUTCDate() - 1);
  while (activeSet.has(today.toISOString().slice(0, 10))) {
    streak += 1;
    today.setUTCDate(today.getUTCDate() - 1);
  }

  const pad = visibleDays.length ? new Date(`${visibleDays[0].day}T00:00:00.000Z`).getUTCDay() : 0;
  const cells = [...Array(pad).fill(null), ...visibleDays];
  const colors = ["bg-stone-100", "bg-amber-200", "bg-amber-300", "bg-amber-500", "bg-amber-700"];

  return (
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6" aria-labelledby="activity-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 id="activity-title" className="font-bold">Learning activity</h2><p className="mt-1 text-sm text-stone-500">Completed lessons and submitted quizzes. Activity shows consistency, not mastery.</p></div>
        <p className="text-sm text-stone-600"><span className="font-semibold text-stone-900">{streak}</span> day streak</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">{activeDays} active days · {activityCount} learning events</p>
        <div className="inline-flex rounded-full bg-stone-100 p-1" role="group" aria-label="Heatmap time range">
          {ranges.map(({ label, days: daysInRange }) => <button key={daysInRange} type="button" onClick={() => setRange(daysInRange)} aria-pressed={range === daysInRange} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${range === daysInRange ? "bg-white text-stone-950 shadow-sm" : "text-stone-600 hover:text-stone-950"}`}>{label}</button>)}
        </div>
      </div>
      <div className="mt-5 overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 auto-cols-[0.72rem] gap-1" aria-label={`${range} day learning activity heatmap`}>
          {cells.map((day, index) => {
            if (!day) return <span key={`pad-${index}`} aria-hidden="true" />;
            const level = day.count === 0 ? 0 : day.count === 1 ? 1 : day.count <= 3 ? 2 : day.count <= 5 ? 3 : 4;
            return <span key={day.day} title={`${day.day}: ${day.count} ${day.count === 1 ? "learning event" : "learning events"}`} aria-label={`${day.day}: ${day.count} ${day.count === 1 ? "learning event" : "learning events"}`} className={`aspect-square rounded-sm ${colors[level]}`} />;
          })}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-2 text-xs text-stone-500"><span>Less</span>{colors.map((color) => <span key={color} className={`h-3 w-3 rounded-sm ${color}`} />)}<span>More</span></div>
    </section>
  );
}

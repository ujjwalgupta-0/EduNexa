const colors = ["bg-stone-100", "bg-amber-200", "bg-amber-300", "bg-amber-500", "bg-amber-700"];

export default function ActivityHeatmapStrip({ days, label = "Recorded learning activity" }) {
  const activeDays = days.filter(({ count }) => count > 0).length;
  const eventCount = days.reduce((total, { count }) => total + count, 0);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2 text-xs text-stone-500"><span>{label}</span><span>{activeDays} active days · {eventCount} events</span></div>
      <div role="img" aria-label={`${label}: ${eventCount} events across ${activeDays} active days`} className="mt-2 grid grid-cols-10 gap-1 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
        {days.map(({ day, count }) => {
          const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
          return <span key={day} title={`${day}: ${count} ${count === 1 ? "event" : "events"}`} className={`aspect-square rounded-sm ${colors[level]}`} />;
        })}
      </div>
    </div>
  );
}

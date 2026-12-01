export function createActivityHeatmap(events, days, now = new Date()) {
  if (!Number.isInteger(days) || days < 1 || days > 366) throw new RangeError("days must be between 1 and 366");
  const end = new Date(now);
  end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days + 1);
  const counts = new Map();

  for (const event of events) {
    const occurredAt = event instanceof Date ? event : event?.occurredAt;
    if (!(occurredAt instanceof Date) || Number.isNaN(occurredAt.getTime())) continue;
    const day = occurredAt.toISOString().slice(0, 10);
    if (occurredAt < start || occurredAt >= new Date(end.getTime() + 24 * 60 * 60 * 1000)) continue;
    counts.set(day, (counts.get(day) || 0) + 1);
  }

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const day = date.toISOString().slice(0, 10);
    return { day, count: counts.get(day) || 0 };
  });
}

export function calculateCurrentStreak(days, now = new Date()) {
  const activeDays = new Set(days.filter(({ count }) => count > 0).map(({ day }) => day));
  const cursor = new Date(now);
  cursor.setUTCHours(0, 0, 0, 0);
  if (!activeDays.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (activeDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

import test from "node:test";
import assert from "node:assert/strict";
import { calculateCurrentStreak, createActivityHeatmap } from "../lib/learning-analytics.js";

test("builds real daily counts using UTC calendar dates", () => {
  const heatmap = createActivityHeatmap([
    { occurredAt: new Date("2026-11-30T23:59:00.000Z") },
    { occurredAt: new Date("2026-12-01T00:01:00.000Z") },
    { occurredAt: new Date("2026-12-01T12:00:00.000Z") },
  ], 3, new Date("2026-12-01T08:00:00.000Z"));

  assert.deepEqual(heatmap, [
    { day: "2026-11-29", count: 0 },
    { day: "2026-11-30", count: 1 },
    { day: "2026-12-01", count: 2 },
  ]);
});

test("ignores invalid and out-of-range activity without inventing events", () => {
  const heatmap = createActivityHeatmap([
    { occurredAt: new Date("2026-10-31T12:00:00.000Z") },
    { occurredAt: new Date("invalid") },
    { occurredAt: "2026-12-01" },
  ], 1, new Date("2026-12-01T08:00:00.000Z"));

  assert.deepEqual(heatmap, [{ day: "2026-12-01", count: 0 }]);
});

test("streak includes today or falls back to yesterday and stops at a gap", () => {
  const days = [
    { day: "2026-11-28", count: 1 },
    { day: "2026-11-29", count: 1 },
    { day: "2026-11-30", count: 0 },
    { day: "2026-12-01", count: 1 },
  ];
  assert.equal(calculateCurrentStreak(days, new Date("2026-12-01T16:00:00.000Z")), 1);
  assert.equal(calculateCurrentStreak(days, new Date("2026-12-02T16:00:00.000Z")), 1);
});

test("rejects invalid heatmap range", () => {
  assert.throws(() => createActivityHeatmap([], 0), RangeError);
});

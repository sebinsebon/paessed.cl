import test from "node:test";
import assert from "node:assert/strict";
import { streakVisual } from "../lib/streak-visual.ts";

test("daily fill reflects the effective goal and caps at 100 percent", () => {
  for (const goal of [1, 2, 3]) for (let today = 0; today <= goal + 1; today++) {
    const v = streakVisual(7, today, goal);
    assert.equal(v.progress, Math.min(1, today / goal));
    assert.equal(v.full, today >= goal);
  }
  assert.equal(streakVisual(null, null, null).tier, "unknown");
  assert.equal(streakVisual(null, null, null).progress, 0);
});
test("streak level thresholds are independent of daily fill", () => {
  for (const [days, tier] of [[0,"ash"],[1,"spark"],[6,"spark"],[7,"warm"],[14,"warm"],[15,"blaze"],[29,"blaze"],[30,"legend"]]) {
    assert.equal(streakVisual(days, 0, 3).tier, tier);
    assert.equal(streakVisual(days, 0, 3).progress, 0);
  }
});

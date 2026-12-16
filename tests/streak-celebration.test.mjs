import test from "node:test";
import assert from "node:assert/strict";
import { streakVisual, streakCelebration, streakFillBoundary } from "../lib/streak-visual.ts";
const state = (days, today, goal = 3) => ({days, today, goal});
test("daily fill is independent of tier and clamps at both endpoints", () => {
  assert.equal(streakFillBoundary(0), "118%");
  assert.equal(streakFillBoundary(1), "-18%");
  for (const days of [1,7,15,30,100]) {
    assert.equal(streakVisual(days,1,3).progress, 1/3);
    assert.equal(streakVisual(days,4,3).progress, 1);
  }
});
test("celebration is triggered only by a new completed streak", () => {
  for (const [days, kind] of [[1,"spark"],[7,"warm"],[15,"blaze"],[30,"legend"],[100,"century"]]) {
    assert.equal(streakCelebration(state(days-1,2), state(days,3)), kind);
    assert.equal(streakCelebration(state(days,3), state(days,3)), null);
    assert.equal(streakCelebration(state(days,3), state(days,0)), null);
    assert.equal(streakCelebration(null, state(days,3)), null);
  }
  assert.equal(streakCelebration(state(null,null,null), state(100,3)),null);
  assert.equal(streakCelebration(state(7,1),state(7,2)),null);
  assert.equal(streakCelebration(state(100,3),state(7,3)),null);
});
test("lowering the goal without completing another node does not celebrate", () => {
  assert.equal(streakCelebration(state(7,2,3), state(7,2,2)), null);
  assert.equal(streakCelebration(state(7,2,3), state(7,1,1)), null);
});
test("actual progress or a newly recorded streak day still celebrates", () => {
  assert.equal(streakCelebration(state(7,1,2), state(7,2,2)), "warm");
  assert.equal(streakCelebration(state(7,1,1), state(8,1,1)), "warm");
});

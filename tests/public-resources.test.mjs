import test from "node:test";
import assert from "node:assert/strict";
import { M1_UNITS } from "../lib/m1-curriculum.ts";
import { M1_GUIDES, MINI_EXAM } from "../lib/m1-public-guides.ts";
import { M1_SCORE_REFERENCE, estimateM1Score } from "../lib/public-score.ts";
import { indexablePaths } from "../lib/seo.ts";
import { analyticsPath } from "../lib/analytics/config.ts";

test("every M1 unit has an original guide and question with an explanation", () => {
  assert.equal(M1_UNITS.length, 16);
  assert.deepEqual(Object.keys(M1_GUIDES).sort(), M1_UNITS.map(unit => unit.id).sort());
  for (const unit of M1_UNITS) {
    const guide = M1_GUIDES[unit.id];
    for (const field of ["overview", "rule", "example", "mistake"]) assert.ok(guide[field].length > 20);
    assert.ok(guide.practice.options[guide.practice.answer]);
    assert.ok(guide.practice.explanation.length > 20);
    assert.equal(new Set(guide.practice.options).size, 4);
  }
});
test("mini exam uses eight distinct original questions with four options", () => {
  assert.equal(MINI_EXAM.length, 8);
  assert.equal(new Set(MINI_EXAM.map(q => q.prompt)).size, 8);
  for (const q of MINI_EXAM) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options[q.answer]);
  }
});
test("DEMRE estimate matches the published scale and rejects invalid values", () => {
  assert.equal(M1_SCORE_REFERENCE.length, 61);
  assert.equal(estimateM1Score(0),100);
  assert.equal(estimateM1Score(40),664);
  assert.equal(estimateM1Score(51),804);
  assert.equal(estimateM1Score(60),1000);
  assert.ok(M1_SCORE_REFERENCE.every((score, i) => i === 0 || score > M1_SCORE_REFERENCE[i-1]));
  for (const input of [-1, 61, 4.5, NaN, Infinity, "30"]) assert.equal(estimateM1Score(input), null);
});
test("the eight public resource paths are indexable and analytics uses only known paths", () => {
  const paths=indexablePaths.filter(path => path.startsWith("/paes/"));
  assert.equal(paths.length, 8);
  for (const path of paths) assert.equal(analyticsPath(path),path);
  assert.equal(analyticsPath("/paes/m1/private-user-data"),"/other");
});

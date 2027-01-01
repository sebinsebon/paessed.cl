import test from "node:test";
import assert from "node:assert/strict";
import { M1_UNITS } from "../lib/m1-curriculum.ts";
import { M1_GUIDES, MINI_EXAM, MINI_EXAM_2, EXTRA_PRACTICE, FORMULA_EXTRAS } from "../lib/m1-public-guides.ts";
import { M1_SCORE_REFERENCE, estimateM1Score } from "../lib/public-score.ts";
import katex from "../lib/paessed-runtime/katex.js";
import { splitPublicMath } from "../lib/public-math.ts";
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
test("the ten public resource paths are indexable and analytics uses only known paths", () => {
  const paths=indexablePaths.filter(path => path.startsWith("/paes/"));
  assert.equal(paths.length, 10);
  for (const path of paths) assert.equal(analyticsPath(path),path);
  assert.equal(analyticsPath("/paes/m1/private-user-data"),"/other");
});

test("all 44 original questions are distinct and have an answer and explanation", () => {
  const questions = [...Object.values(M1_GUIDES).map(g => g.practice), ...MINI_EXAM, ...MINI_EXAM_2, ...Object.values(EXTRA_PRACTICE).flat()];
  assert.equal(questions.length, 44);
  assert.equal(new Set(questions.map(q => q.prompt)).size, 44);
  for (const q of questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options[q.answer]);
    assert.ok(q.explanation.length > 20);
  }
  assert.equal(MINI_EXAM_2.length, 8);
  for (const questions of Object.values(EXTRA_PRACTICE)) assert.equal(questions.length, 3);
});
test("every explicit LaTeX expression renders using the bundled KaTeX; CLP is prose", () => {
  const strings = [];
  const collect = v => {
    if (typeof v === "string") strings.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(collect);
  };
  collect([M1_GUIDES, MINI_EXAM, MINI_EXAM_2, EXTRA_PRACTICE, FORMULA_EXTRAS]);
  let rendered = 0;
  for (const input of strings) for (const part of splitPublicMath(input)) {
    if (part.math) {
      const markup = katex.renderToString("\\displaystyle " + part.text, { throwOnError: true, trust: false });
      assert.match(markup, /<math/);
      assert.doesNotMatch(markup, /katex-error/);
      rendered++;
    } else {
      assert.ok(!part.text.includes(String.fromCharCode(92)), "Unparsed LaTeX: " + part.text);
    }
  }
  assert.ok(rendered > 100);
  assert.deepEqual(splitPublicMath("Cuesta $20.000 y $10.000"), [{math:false,text:"Cuesta $20.000 y $10.000"}]);
  console.log("Rendered math expressions:", rendered);
});

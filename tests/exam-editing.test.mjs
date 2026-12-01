import test from "node:test";
import assert from "node:assert/strict";
import { applyAdvancedQuestionJson, applyQuestionPatch, inspectQuestion } from "../lib/exam-editing.ts";

function change(document, patch) {
  const view = inspectQuestion(document, 0);
  return applyQuestionPatch(document, 0, {
    number: view.number, stem: view.stem, answer: view.answer,
    options: view.options.map(option => option.text), ...patch,
  });
}

const questions = [
  { id: "a1", source_id: "a", number: "1", stem: "Primer enunciado" },
  { id: "b1", source_id: "b", number: "1", stem: "Otro enunciado" },
  { id: "a2", source_id: "a", number: "2", stem: "Segunda pregunta" },
];
const exam = {
  format: "paessed-benchmark", questions,
  exam: { expected_questions: questions.map(({ id, source_id, number }) => ({ id, source_id, number })) },
};

test("la numeración de un paquete es única dentro de cada fuente", () => {
  assert.equal(change(exam, { stem: "Texto editado" }).questions[0].stem, "Texto editado");
  assert.throws(() => change(exam, { number: "2" }), /Ya existe/);
});

test("la renumeración avanzada actualiza la selección del paquete", () => {
  const edited = applyAdvancedQuestionJson(exam, 0, JSON.stringify({ ...questions[0], number: "3" }));
  assert.equal(edited.exam.expected_questions[0].number, "3");
  assert.equal(edited.questions[0].number, "3");
  assert.deepEqual(edited.exam.expected_questions.slice(1), exam.exam.expected_questions.slice(1));
  assert.equal(exam.exam.expected_questions[0].number, "1");
});

test("el editor compara el número que se guardará en un ensayo genérico", () => {
  const document = { questions: [{ number: 1 }, { number: 2 }] };
  assert.throws(() => change(document, { number: "02" }), /Ya existe/);
});

test("el modo avanzado conserva los identificadores alternativos de preguntas importadas", () => {
  for (const key of ["question_id", "questionId"]) {
    const document = { questions: [{ [key]: "pregunta-1", stem: "Texto" }] };
    assert.throws(() => applyAdvancedQuestionJson(document, 0, JSON.stringify({ [key]: "nueva" })), /ID interno/);
  }
});

"use client";

import { useState } from "react";
import type { PracticeQuestion } from "@/lib/m1-public-guides";
import styles from "./resources.module.css";

export function MiniExam({ questions }: { questions: PracticeQuestion[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const answered = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  return <section>
    <h2>Miniensayo de 8 preguntas</h2>
    <p className="mb-4">Selecciona una alternativa por pregunta y revisa tus resultados al terminar. No necesitas cuenta y tus respuestas no se guardan.</p>
    <p className="mb-4 font-bold" aria-live="polite">{answered} de {questions.length} respondidas</p>
    <form onSubmit={e => { e.preventDefault(); if (answered === questions.length) setSubmitted(true); }} className={styles.lessons}>
      {questions.map((q, i) => <div key={i} className={styles.lesson}>
        <fieldset className={styles.question}><legend>{i + 1}. {q.prompt}</legend>
          <div className={styles.choices}>{q.options.map((option, j) => <label className={styles.choice} key={j}><input type="radio" name={`pregunta-${i}`} value={j} checked={answers[i] === j} disabled={submitted} required onChange={() => setAnswers(previous => ({ ...previous, [i]: j }))} /><span>{String.fromCharCode(65 + j)}. {option}</span></label>)}</div>
        </fieldset>
        {submitted && <div className={styles.feedback}><strong>{answers[i] === q.answer ? "Correcta" : `Respuesta correcta: ${String.fromCharCode(65 + q.answer)}`}</strong><p>{q.explanation}</p></div>}
      </div>)}
      {submitted ? <div className={styles.cta} role="status"><div><div className={styles.result}>{score}/{questions.length}</div><p>Respuestas correctas. Este resultado no se convierte directamente a puntaje PAES.</p></div><button type="button" className={styles.primary} onClick={() => { setAnswers({}); setSubmitted(false); }}>Intentar de nuevo</button></div> : <button className={styles.primary} type="submit" disabled={answered !== questions.length}>Revisar respuestas</button>}
    </form>
  </section>;
}

"use client";

import { Button } from "glisse";
import { GlassLink } from "./glass-link";
import { MathText } from "./math-text";
import { useState } from "react";
import type { PracticeQuestion } from "@/lib/m1-public-guides";
import styles from "./resources.module.css";

export function MiniExam({ questions, title, id }: { questions: PracticeQuestion[]; title: string; id: string }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const answered = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  return <section>
    <h2>{title}</h2>
    <p className="mb-4">Selecciona una alternativa por pregunta y revisa tus resultados al terminar. No necesitas cuenta y tus respuestas no se guardan.</p>
    <p className="mb-4 font-bold" aria-live="polite">{answered} de {questions.length} respondidas</p>
    <form onSubmit={e => { e.preventDefault(); if (answered === questions.length) setSubmitted(true); }} className={styles.lessons}>
      {questions.map((q, i) => <div key={i} className={styles.lesson}>
        <fieldset className={styles.question}><legend>{i + 1}. <MathText text={q.prompt}/></legend>
          <div className={styles.choices}>{q.options.map((option, j) => <label className={styles.choice} key={j}><input type="radio" name={`${id}-pregunta-${i}`} value={j} checked={answers[i] === j} disabled={submitted} required onChange={() => setAnswers(previous => ({ ...previous, [i]: j }))} /><span>{String.fromCharCode(65 + j)}. <MathText text={option}/></span></label>)}</div>
        </fieldset>
        {submitted && <div className={styles.feedback}><strong>{answers[i] === q.answer ? "Correcta" : `Respuesta correcta: ${String.fromCharCode(65 + q.answer)}`}</strong><p><MathText text={q.explanation}/></p></div>}
      </div>)}
      {submitted ? <div className={styles.resultPanel} role="status"><div><div className={styles.result}>{score}/{questions.length}</div><p>Respuestas correctas. Este resultado no se convierte directamente a puntaje PAES.</p></div><div className={styles.ctaActions}><GlassLink href="/registro" primary>Seguir practicando gratis</GlassLink><Button size="lg" variant="glass" type="button" className={styles.quizButton} onClick={() => { setAnswers({}); setSubmitted(false); }}>Intentar de nuevo</Button></div></div> : <Button size="lg" variant="filled" tint="#ff822d" className={styles.quizButton} type="submit" disabled={answered !== questions.length}>Revisar respuestas</Button>}
    </form>
  </section>;
}

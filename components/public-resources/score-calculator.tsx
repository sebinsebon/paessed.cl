"use client";

import { useState } from "react";
import { estimateM1Score, SCORE_SOURCE } from "@/lib/public-score";
import styles from "./resources.module.css";

export function ScoreCalculator() {
  const [correct, setCorrect] = useState("40");
  const score = correct.trim() === "" ? null : estimateM1Score(Number(correct));
  return <section className={styles.panel}>
    <h2>Calcula tu puntaje de referencia</h2>
    <div className={styles.scoreGrid}>
      <div>
        <label htmlFor="correctas" className="block font-bold mb-2">Respuestas correctas (0–60)</label>
        <input className={styles.input} id="correctas" type="number" inputMode="numeric" min={0} max={60} step={1} value={correct} onChange={e => setCorrect(e.target.value)} aria-invalid={score === null} aria-describedby="score-explainer" />
        <input className={styles.range} type="range" min={0} max={60} step={1} value={score === null ? 0 : Number(correct)} onChange={e => setCorrect(e.target.value)} aria-label="Cantidad de respuestas correctas" />
        <p id="score-explainer">{score === null ? "Ingresa un número entero de 0 a 60." : "De las 60 preguntas que sí cuentan para el puntaje."}</p>
      </div>
      <div className={styles.scoreValue} aria-live="polite"><div className={styles.result}>{score ?? "—"}</div><p>Puntaje M1 estimado · escala 100–1000</p></div>
    </div>
    <p className="mt-4">Referencia: <a className={styles.inlineLink} href={SCORE_SOURCE}>DEMRE, PAES de Invierno, Admisión 2027</a>. Es un promedio publicado, no una conversión universal ni una predicción exacta para otra prueba.</p>
  </section>;
}

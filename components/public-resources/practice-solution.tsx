import type { PracticeQuestion } from "@/lib/m1-public-guides";
import { MathText } from "./math-text";
import styles from "./resources.module.css";

export function PracticeSolution({ question: q, title = "Ejercicio de práctica" }: { question: PracticeQuestion; title?: string }) {
  return <div className={styles.practice}><h3>{title}</h3><p><MathText text={q.prompt}/></p><ol>{q.options.map(option => <li key={option}><MathText text={option}/></li>)}</ol><details><summary>Ver solución</summary><p><strong>Alternativa {String.fromCharCode(65 + q.answer)}.</strong> <MathText text={q.explanation}/></p></details></div>;
}

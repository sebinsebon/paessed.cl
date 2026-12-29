import type { CSSProperties } from "react";
import { ChartColumn, Hash, Sigma, Triangle } from "lucide-react";
import { M1_AXES } from "@/lib/m1-curriculum";
import s from "./hero-progress.module.css";

const icons = [Hash, Sigma, Triangle, ChartColumn];
// Valores de muestra: en la portada todavía no hay respuestas tuyas.
const sample = [12, 9, 6, 4];

/** «Progreso por eje» al lado del titular: los tramos suben al abrir la página. */
export function HeroProgress() {
  return <section className={s.card} aria-labelledby="hero-progress-title">
    <header>
      <h2 id="hero-progress-title">Progreso por eje</h2>
      <span>Vista de muestra</span>
    </header>
    {M1_AXES.map((axis, i) => {
      const Icon = icons[i];
      return <div key={axis.id} className={s.axis} data-axis={axis.id} style={{ "--row": i } as CSSProperties}>
        <div><span className="study-symbol"><Icon size={19}/></span><b>{axis.name}</b><small>{sample[i]} / 15</small></div>
        <span className={s.meter} role="progressbar" aria-label={axis.name} aria-valuemin={0} aria-valuemax={15} aria-valuenow={sample[i]}>
          {Array.from({ length: 15 }, (_, n) => <i key={n} data-on={n < sample[i] || undefined} style={{ "--n": n } as CSSProperties}/>)}
        </span>
      </div>;
    })}
    <p>Cada tramo es una respuesta. Con 15 en un eje, Paessed estima tu dominio.</p>
  </section>;
}

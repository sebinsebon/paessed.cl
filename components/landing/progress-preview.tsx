import { useEffect } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { ChartColumn, Hash, Sigma, Triangle } from "lucide-react";
import styles from "./landing.module.css";

const axes = [
  { id: "numeros", name: "Números", Icon: Hash, start: 52, end: 82 },
  { id: "algebra", name: "Álgebra y funciones", Icon: Sigma, start: 32, end: 68 },
  { id: "geometria", name: "Geometría", Icon: Triangle, start: 21, end: 46 },
  { id: "datos", name: "Probabilidad y estadística", Icon: ChartColumn, start: 39, end: 71 },
];

function Axis({ axis, progress }: { axis: typeof axes[number]; progress: MotionValue<number> }) {
  const { id, name, Icon, start, end } = axis;
  const percent = useTransform(progress, p => Math.round(start + (end - start) * p));
  const scaleX = useTransform(percent, value => value / 100);
  return <div className={styles.axis} data-axis={id}>
    <span className="study-symbol"><Icon size={19}/></span>
    <span className="study-axis-info">
      <span>{name}</span>
      <small><motion.span>{percent}</motion.span>%</small>
      <span className="study-meter"><motion.span style={{ scaleX }}/></span>
    </span>
  </div>;
}

const curve = "M0 110 C38 110 42 76 82 76 S130 92 161 92 S218 49 262 49 S311 65 340 65 S397 17 448 17";

function Graph({ progress }: { progress: MotionValue<number> }) {
  const length = useTransform(progress, [0, 1], [.37, 1]);
  return <svg className={styles.graph} viewBox="0 0 448 128" fill="none">
    <defs>
      <pattern id="landing-grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M0 32V0H32" stroke="currentColor" opacity=".24"/>
        <circle r="2" fill="currentColor" opacity=".4"/>
      </pattern>
    </defs>
    <rect width="448" height="128" fill="url(#landing-grid)"/>
    <path d="M0 127H448M82 0V128" stroke="currentColor" opacity=".3"/>
    <path d="M0 110 448 17M161 92V128M262 49V128M340 65V128" stroke="currentColor" strokeDasharray="4 5" opacity=".45"/>
    <path d={curve} stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 6" opacity=".48"/>
    <motion.path d={curve} stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" style={{ pathLength: length }}/>
    {[[82,76],[161,92],[262,49],[340,65],[448,17]].map(([x,y]) =>
      <circle key={x} cx={x} cy={y} r="5" fill="var(--surface-raised)" stroke="var(--primary)" strokeWidth="3"/>)}
    <text x="373" y="24" fill="currentColor" fontFamily="Georgia" fontStyle="italic" fontSize="19">f(x)</text>
  </svg>;
}

export function ProgressPreview({ scroll }: { scroll: MotionValue<number> }) {
  // Start with the server's sample values, then follow the browser preference.
  const reduced = useMotionValue(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduced.set(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, [reduced]);
  const progress = useTransform(() => reduced.get() ? 1 : Math.min(1, scroll.get() / .8));
  const y = useTransform(progress, [0, 1], [8, -8]);
  const scale = useTransform(progress, [0, 1], [.98, 1]);
  const average = useTransform(progress, p => Math.round(36 + 31 * p));

  return <motion.figure className={styles.preview} style={{ y, scale }} aria-label="Ejemplo de progreso en los cuatro ejes de Matemática M1">
    <figcaption>Tu progreso M1 <span>Datos de ejemplo</span></figcaption>
    <div aria-hidden="true">
      <div className={styles.summary}>
        <div><small>Dominio general</small><strong><motion.span>{average}</motion.span>%</strong></div>
        <Graph progress={progress}/>
      </div>
      {axes.map(axis => <Axis key={axis.id} axis={axis} progress={progress}/>)}
    </div>
  </motion.figure>;
}

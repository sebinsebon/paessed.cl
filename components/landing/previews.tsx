"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ChartColumn, FileText, Hash, Sigma, Triangle, Upload } from "lucide-react";
import { DEFAULT_QUESTION_INDEX } from "@/lib/learning/catalog";
import { M1_AXES, type M1UnitId } from "@/lib/m1-curriculum";
import { SegmentedControl } from "glisse";
import { DetailsButton } from "../exam-row-buttons";
import { TopicAxis } from "../playground-topic-picker";
import s from "./previews.module.css";

/** El mismo selector de Práctica libre, con el conteo real del banco. */
const axes = M1_AXES.map((axis, i) => {
  const Icon = [Hash, Sigma, Triangle, ChartColumn][i];
  return { value: axis.id, label: <><Icon size={20}/><span className="sr-only">{axis.name}</span></> };
});

export function PracticePreview() {
  const [current, setCurrent] = useState<string>(axes[0].value);
  const [selected, setSelected] = useState<M1UnitId[]>(() => M1_AXES.flatMap(axis => axis.units.map(unit => unit.id)));
  const count = DEFAULT_QUESTION_INDEX.filter(q => selected.includes(q.unitId as M1UnitId)).length;
  return <div className={s.practice}>
    <SegmentedControl className={s.selector} aria-label="Eje de práctica" size="lg" items={axes} value={current} onValueChange={setCurrent}/>
    {M1_AXES.map(axis => <div key={axis.id} className={`topic-board ${s.panel}`} data-active={axis.id === current}>
      <TopicAxis axis={axis} selected={selected} onChange={setSelected}/>
    </div>)}
    <p aria-live="polite"><b>{count}</b> preguntas disponibles</p>
  </div>;
}

function Row({ title, note }: { title: string; note: string }) {
  const [open, setOpen] = useState(false);
  return <article className="exam-row">
    <div className={`exam-line ${s.line}`}>
      <div><h4>{title}</h4><p>{note}</p></div>
      <DetailsButton open={open} onClick={() => setOpen(!open)}/>
    </div>
    <AnimatePresence initial={false}>
      {open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
        <div className={s.map}>{Array.from({ length: 65 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
      </motion.div>}
    </AnimatePresence>
  </article>;
}

export function ExamsPreview() {
  return <div className={`exam-library ${s.library}`}>
    {[2027, 2026, 2025].map(year => <Row key={year} title={`PAES M1 Invierno · Admisión ${year}`} note="65 preguntas"/>)}
  </div>;
}

/** El puntero de siempre de Windows. */
const WinArrow = () => <svg width="14" height="22" viewBox="0 0 12 19" aria-hidden="true">
  <path d="M1 1v14.5l3.4-3.2 2.3 5.4 2.6-1.1-2.3-5.3H12z" fill="#fff" stroke="#000" strokeWidth="1" strokeLinejoin="miter"/>
</svg>;

/** La carpeta amarilla de Windows. */
const WinFolder = () => <svg width="16" height="14" viewBox="0 0 24 20" aria-hidden="true">
  <path d="M1 3a2 2 0 0 1 2-2h6l3 3h9a2 2 0 0 1 2 2v2H1z" fill="#e0a526"/>
  <path d="M1 6h22v11a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" fill="#ffd45e"/>
</svg>;

const steps = ["Archivo", "Biblioteca", "Práctica"];
// Dónde está el cursor en cada paso, en porcentaje de la escena.
const cursor = [{ left: "24%", top: "54%" }, { left: "70%", top: "46%" }, { left: "86%", top: "58%" }, { left: "14%", top: "62%" }];

/** De una carpeta a la biblioteca y al visor. Avanza solo mientras está a la vista. */
export function ImportPreview() {
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root, { amount: .5 });
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (reduced) { setStage(2); return; }
    if (!visible) return;
    const timer = window.setTimeout(() => setStage(value => (value + 1) % 4), [1500, 1700, 1900, 4200][stage]);
    return () => window.clearTimeout(timer);
  }, [stage, visible, reduced]);
  const spring = { type: "spring" as const, bounce: .12, duration: .8 };
  const step = stage === 0 ? 0 : stage < 3 ? 1 : 2;

  return <div ref={root} className={s.demo} aria-hidden="true" inert data-step={step}>
    <ol>{steps.map((name, i) => <li key={name} data-on={i <= step}><span/>{name}</li>)}</ol>
    <div className={s.scene}>
      <div className={s.folder}>
        <div className={s.title}><WinFolder/> Descargas<span><i>—</i><i>☐</i><i>✕</i></span></div>
        <p className={s.path}>Este equipo › Descargas</p>
        <p><FileText size={16} color="#e5484d"/> Guía de álgebra.pdf</p>
        <p data-picked={stage === 0 || undefined} data-gone={stage > 0 || undefined}><FileText size={16} color="#ff822d"/> Ensayo del colegio.paessed</p>
        <p><WinFolder/> Apuntes</p>
        <p><FileText size={16} color="#e5484d"/> Horario.pdf</p>
      </div>
      <div className={s.library2} data-over={stage === 1 || undefined}>
        <b>Ensayos</b>
        {stage >= 2
          ? <motion.div className={`exam-library ${s.saved}`} initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}>
              <Row title="Ensayo del colegio" note="65 preguntas · Importado"/>
            </motion.div>
          : <div className={s.drop}><Upload size={22}/> Importar .paessed</div>}
      </div>
      <AnimatePresence>
        {stage === 1 && <motion.div key="drag" className={s.dragged} initial={{ left: "8%", top: "48%", scale: 1 }} animate={{ left: "56%", top: "40%", scale: 1.06, rotate: -3 }} exit={{ opacity: 0, scale: .6 }} transition={{ ...spring, duration: 1.1 }}>
          <FileText size={16}/> Ensayo del colegio.paessed
        </motion.div>}
        {stage === 3 && <motion.div key="viewer" className={s.viewer} initial={{ opacity: 0, scale: .5, x: "24%" }} animate={{ opacity: 1, scale: 1, x: "0%" }} exit={{ opacity: 0, scale: .92 }} transition={spring}>
          <header><span>Guardar y salir</span><b>Ensayo del colegio</b><span>1 / 65</span></header>
          <p>Si 3x + 5 = 20, ¿cuál es el valor de x?</p>
          {["3", "5", "15"].map((value, i) => <motion.i key={value} animate={i === 1 ? { backgroundColor: "rgb(255 130 45 / .28)", borderColor: "rgb(255 130 45)" } : {}} transition={{ delay: 1.1 }}>{"ABC"[i]}) {value}</motion.i>)}
        </motion.div>}
      </AnimatePresence>
      <motion.span className={s.cursor} initial={false} animate={cursor[stage]} transition={{ ...spring, duration: 1.1 }}><WinArrow /></motion.span>
    </div>
  </div>;
}

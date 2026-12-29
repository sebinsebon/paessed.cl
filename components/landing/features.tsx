import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Files, Flame, Shapes, Star, Waypoints, Zap } from "lucide-react";
import { motion, useReducedMotion, useMotionValue, useTransform, animate } from "motion/react";
import { ExamsPreview, ImportPreview, PracticePreview } from "./previews";
import route from "../learning/route/route.module.css";
import { Tilt } from "./tilt";
import { useDevMode } from "../dev-context";
import { repositoryUrl } from "../support-link";
import s from "./features.module.css";

const topics = [
  ["Porcentajes", "Números", "numeros", "Repaso"],
  ["Potencias y raíces enésimas", "Números", "numeros", "Refuerzo"],
  ["Ecuaciones de primer grado", "Álgebra y funciones", "algebra", "Repaso"],
];

function RoutePreview() {
  return <div className={s.route} aria-hidden="true">
    {topics.map(([title,axis,id,mode],i) =>
      <motion.div key={title} initial={{ opacity: 0, x: -32 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .8 }}
        transition={{ type: "spring", bounce: 0, duration: .6, delay: i * .18 }}>
        <span className={`${route.tactileNode} ${[route.completedNode,route.activeNode,""][i]}`}>{i ? i+1 : <Check/>}</span>
        <div data-axis={id}><b>{title}</b><small><strong>{axis}</strong> · {mode}</small></div>
      </motion.div>)}
  </div>;
}

function StarCount({value}: {value: number}) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, n => Math.round(n).toLocaleString("es-CL"));
  const reduced = useReducedMotion();
  return <motion.span onViewportEnter={() => animate(count, value, {duration: reduced ? 0 : .8})}
    viewport={{once:true}}>{rounded}</motion.span>;
}

function Repository() {
  const { local } = useDevMode();
  const [stars,setStars] = useState<number>();
  useEffect(() => {
    // The offline study launcher must not make network requests for the count.
    if (local && process.env.NODE_ENV === "development") return;
    const controller = new AbortController();
    fetch("/api/github-stars", { signal: controller.signal, referrerPolicy: "no-referrer" })
      .then(response => response.status === 200 ? response.json() : null)
      .then(repo => { if (typeof repo?.stargazers_count === "number") setStars(repo.stargazers_count); })
      .catch(() => {});
    return () => controller.abort();
  }, [local]);
  return <section className={s.repo}>
    <h2>Un proyecto de código público <em>y sin fines de lucro.</em></h2>
    <p>Si Paessed te ayuda a estudiar, puedes darle una estrella en GitHub.</p>
    <div className={s.contribute}>
      <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
        <span>sebinsebon/<b>paessed.cl</b> <ArrowUpRight size={18}/></span>
        <strong><Star size={18}/> Star en GitHub {stars !== undefined && <StarCount value={stars}/>}</strong>
      </a>
    </div>
  </section>;
}

export function LandingFeatures() {
  return <section className={s.features} id="practica" aria-labelledby="practice-title">
    <h2 id="practice-title">Sigue tu ruta o <em>practica a tu ritmo.</em></h2>
    <div role="region" aria-label="Formas de estudiar" className={s.grid}>
      <Tilt className={s.learn}>
        <div><h3><Waypoints/>Aprender</h3>
          <p>Sigue una ruta personalizada según tu nivel en cada eje y subeje. Cada sesión combina 5 preguntas para repasar lo que ya sabes y reforzar lo que más te cuesta.</p>
          <p>Estudia cada día para mantener tu racha. Suma XP en cada sesión y abre un cofre al completar las 7 sesiones del tramo.</p>
          <div className={s.rewards}><Flame size={18}/> Racha diaria <Zap size={17}/> XP extra en cofres</div>
        </div>
        <RoutePreview/>
      </Tilt>
      <Tilt className={s.stacked}>
        <div><h3><Shapes/>Práctica libre</h3>
          <p>Elige los subejes que quieres practicar. Combina preguntas de distintos años, tus ensayos y tus guardadas.</p>
        </div>
        <PracticePreview/>
      </Tilt>
      <Tilt className={s.wide}>
        <div><h3><Files/>Ensayos</h3>
          <p>Encuentra tus ensayos en una sola biblioteca. Empieza uno nuevo, retoma el que dejaste a medias o revisa tus respuestas.</p>
        </div>
        <ExamsPreview/>
      </Tilt>
    </div>
    <section id="importar" className={s.row}>
      <div><h2>Trae <em>tus propios ensayos.</em></h2>
        <ol>
          <li><b>Prepara el PDF de M1.</b> Incluye el solucionario si lo tienes.</li>
          <li><b>Convierte el archivo.</b> Entrega la <a href="https://github.com/sebinsebon/paes-importer-skill" target="_blank" rel="noreferrer">skill PAES Importer <ArrowUpRight size={14}/></a> completa y tus archivos a un asistente que pueda ejecutar código. Pídele que siga SKILL.md y genere el archivo .paessed.</li>
          <li><b>Impórtalo en Ensayos.</b> Selecciona el .paessed, revisa la vista previa y guárdalo en este navegador. También podrás usar sus preguntas en Práctica libre.</li>
        </ol>
      </div>
      <ImportPreview/>
    </section>
    <Repository/>
  </section>;
}

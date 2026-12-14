import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Files, FileText, Flame, FolderUp, MousePointer2, Shapes, Star, Waypoints, Zap } from "lucide-react";
import { motion, useReducedMotion, useMotionValue, useTransform, animate } from "motion/react";
import { M1_AXES, type M1UnitId } from "@/lib/m1-curriculum";
import { TopicAxis } from "../playground-topic-picker";
import route from "../learning/route/route.module.css";
import { useDevMode } from "../dev-context";
import { repositoryUrl, SupportLink } from "../support-link";
import s from "./features.module.css";

const topics = [
  ["Porcentajes", "Números", "numeros", "Repaso"],
  ["Potencias y raíces enésimas", "Números", "numeros", "Refuerzo"],
  ["Ecuaciones de primer grado", "Álgebra y funciones", "algebra", "Repaso"],
];

function RoutePreview() {
  return <div className={s.route} aria-hidden="true">
    {topics.map(([title,axis,id,mode],i) =>
      <div key={title}>
        <span className={`${route.tactileNode} ${[route.completedNode,route.activeNode,""][i]}`}>{i ? i+1 : <Check/>}</span>
        <div data-axis={id}><b>{title}</b><small><strong>{axis}</strong> · {mode}</small></div>
      </div>)}
  </div>;
}

function PracticePreview() {
  const [selected, setSelected] = useState<M1UnitId[]>(["porcentaje", "potencias-raices-enesimas"]);
  return <div className={`topic-board ${s.practice}`}>
    <TopicAxis axis={M1_AXES[0]} selected={selected} onChange={setSelected}/>
  </div>;
}

function ExamRow({title, imported = false}: {title: string; imported?: boolean}) {
  return <div className={s.exam}>
    <div><b>{title}</b><small>65 preguntas{imported && " · Importado"}</small></div>
    <small>Detalles <ChevronDown size={13}/></small>
    <span>Practicar <ArrowRight size={14}/></span>
  </div>;
}

function ImportPreview() {
  return <div className={s.demo} aria-hidden="true">
    <div className={s.drop}><FolderUp size={34}/>Arrastra tu ensayo aquí</div>
    <div className={s.file}><FileText size={22}/>Ensayo del colegio.paessed<MousePointer2 fill="currentColor"/></div>
    <div className={s.library}>
      <div><Files size={20}/> Mis ensayos</div>
      <ExamRow title="Ensayo del colegio" imported/>
      <ExamRow title="PAES M1 Invierno · Admisión 2027"/>
      <ExamRow title="PAES M1 Invierno · Admisión 2026"/>
    </div>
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
    <p>Si Paessed te ayuda a estudiar, puedes darle una estrella en GitHub o hacer un aporte voluntario.</p>
    <div className={s.contribute}>
      <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
        <span>sebinsebon/<b>paessed.cl</b> <ArrowUpRight size={18}/></span>
        <strong><Star size={18}/> Star en GitHub {stars !== undefined && <StarCount value={stars}/>}</strong>
      </a>
      <SupportLink className={s.support} />
    </div>
  </section>;
}

export function LandingFeatures() {
  return <section className={s.features} id="practica" aria-labelledby="practice-title">
    <h2 id="practice-title">Sigue tu ruta o <em>practica a tu ritmo.</em></h2>
    <div className={s.grid}>
      <article className={s.learn}>
        <div><h3><Waypoints/>Aprender</h3>
          <p>Sigue una ruta personalizada según tu nivel en cada eje y subeje. Cada sesión combina 5 preguntas para repasar lo que ya sabes y reforzar lo que más te cuesta.</p>
          <p>Estudia cada día para mantener tu racha. Suma XP en cada sesión y abre un cofre al completar las 7 sesiones del tramo.</p>
          <div className={s.rewards}><Flame size={18}/> Racha diaria <Zap size={17}/> XP extra en cofres</div>
        </div>
        <RoutePreview/>
      </article>
      <article>
        <h3><Shapes/>Práctica libre</h3>
        <p>Elige los subejes que quieres practicar. Combina preguntas de distintos años, tus ensayos y tus guardadas.</p>
        <PracticePreview/>
      </article>
      <article>
        <h3><Files/>Ensayos</h3>
        <p>Encuentra tus ensayos en una sola biblioteca. Empieza uno nuevo, retoma el que dejaste a medias o revisa tus respuestas.</p>
        <div className={s.exams} aria-hidden="true">
          {[2027,2026,2025].map(year => <ExamRow key={year} title={`PAES M1 Invierno · Admisión ${year}`}/>)}
        </div>
      </article>
    </div>
    <section className={s.row}>
      <div><h2>Trae <em>tus propios ensayos.</em></h2>
        <ol>
          <li><b>Prepara el PDF de M1.</b> Incluye el solucionario si lo tienes.</li>
          <li><b>Convierte el archivo.</b> Entrega la <a href="https://github.com/sebinsebon/paes-importer-skill" target="_blank" rel="noreferrer">skill PAES Importer <ArrowUpRight size={14}/></a> completa y tus archivos a un asistente que pueda ejecutar código. Pídele que siga SKILL.md y genere el archivo .paessed.</li>
          <li><b>Impórtalo en Ensayos.</b> Arrastra el .paessed, revisa la vista previa y guárdalo en este navegador. También podrás usar sus preguntas en Práctica libre.</li>
        </ol>
      </div>
      <ImportPreview/>
    </section>
    <Repository/>
  </section>;
}

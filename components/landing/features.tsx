import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Clock3, Files, FileText, Flame, FolderUp, MousePointer2, Shapes, Star, Waypoints, Zap } from "lucide-react";
import route from "../learning/route/route.module.css";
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

function ImportPreview() {
  return <div className={s.demo} aria-hidden="true">
    <div className={s.drop}><FolderUp size={34}/>Arrastra tu ensayo aquí</div>
    <div className={s.file}><FileText size={22}/>Ensayo M1.paessed<MousePointer2 fill="currentColor"/></div>
    <div className={s.question}>
      <div><b>Ensayo M1</b><Clock3 size={14}/> 01:46:32</div>
      <small>Pregunta 12 de 65</small>
      <b>Una mochila cuesta $20.000. Con un 15 % de descuento, ¿cuánto pagas?</b>
      {["$3.000", "$15.000", "$17.000", "$18.500"].map((value,i)=><span key={value}><i>{String.fromCharCode(65+i)}</i>{value}</span>)}
      <div><small>12 de 65 respondidas</small><strong>Siguiente →</strong></div>
    </div>
  </div>;
}

function Repository() {
  const [stars,setStars] = useState<number>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.github.com/repos/sebinsebon/paessed.cl", { signal: controller.signal, referrerPolicy: "no-referrer" })
      .then(response => response.ok ? response.json() : null)
      .then(repo => { if (typeof repo?.stargazers_count === "number") setStars(repo.stargazers_count); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return <section className={s.repo}>
    <h2>Un proyecto de código público <em>y sin fines de lucro.</em></h2>
    <p>Si Paessed te ayuda a estudiar, dale una estrella en GitHub para que más estudiantes lo descubran.</p>
    <a href="https://github.com/sebinsebon/paessed.cl" target="_blank" rel="noreferrer">
      <span>sebinsebon/<b>paessed.cl</b> <ArrowUpRight size={20}/></span>
      <strong><Star size={18}/> Dar estrella {stars !== undefined && <span>{stars}</span>}</strong>
    </a>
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
        <div className={s.sample}><b>Números</b><small>2 seleccionados</small>
          {["Números enteros y racionales","Porcentajes","Potencias y raíces enésimas"].map((name,i)=>
            <div key={name}><i>{i>0 && <Check size={13} strokeWidth={3}/>}</i>{name}</div>)}
        </div>
      </article>
      <article>
        <h3><Files/>Ensayos</h3>
        <p>Encuentra tus ensayos en una sola biblioteca. Empieza uno nuevo, retoma el que dejaste a medias o revisa tus respuestas.</p>
        <div className={s.sample}><b>Mis ensayos</b><small>Matemática M1</small>
          {[["Ensayo de invierno","32 de 65"],["Ensayo del colegio","Importado"],["Ensayo de verano","Completado"]].map(([title,state])=>
            <div key={title}><FileText size={16}/>{title}<small>{state}</small></div>)}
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

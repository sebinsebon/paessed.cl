import Link from "next/link";
import { ArrowRight, Check, Files, FolderUp, Shapes, Waypoints } from "lucide-react";
import { Chest } from "../learning/reward";
import styles from "./features.module.css";

const modes = [
  { title: "Aprender", Icon: Waypoints, href: "/app/aprender", copy: "Sigue una ruta que se adapta a tus respuestas. Cada sesión tiene 5 preguntas. Completa 7 sesiones para abrir el cofre del tramo.", art: <RoutePreview /> },
  { title: "Práctica libre", Icon: Shapes, href: "/app/playground", copy: "Tú eliges las preguntas. Filtra por tema y año o vuelve a las que guardaste.", art: <Geometry /> },
  { title: "Ensayos", Icon: Files, href: "/app/ensayos", copy: "Resuelve una prueba completa de M1. Si haces una pausa, retoma donde quedaste.", art: <AnswerSheet /> },
];

function RoutePreview() {
  return <div className={styles.route} aria-hidden="true">
    <svg viewBox="0 0 480 124" fill="none">
      <path d="M24 86 C96 86 84 30 144 30 S204 86 264 86 S324 30 384 30 Q420 30 449 63" stroke="var(--surface-4)" strokeWidth="6" strokeDasharray="6 5"/>
      <path d="M24 86 C96 86 84 30 144 30 S204 86 264 86" stroke="var(--secondary)" strokeWidth="5"/>
    </svg>
    {[86,58,30,58,86,58,30].map((y,i) =>
      <span key={i} data-state={i < 4 ? "done" : i === 4 ? "current" : "next"}
        style={{ left: (24 + i * 60) / 4.8 + "%", top: y / 1.24 + "%" }}>
        {i < 4 ? <Check size="55%" strokeWidth={3}/> : i+1}
      </span>)}
    <Chest earned={false}/>
  </div>;
}

function Geometry() {
  return <svg aria-hidden="true" className={styles.art} viewBox="0 0 140 130">
    <circle cx="70" cy="69" r="54" strokeDasharray="4 5"/>
    <path d="M18 85 83 17 111 105Z" fill="var(--secondary-soft)"/>
    <path d="M83 17 64 96M18 85 111 105" strokeDasharray="4 4"/>
    <path d="m66 85 11 2-2 11"/>
    <circle cx="83" cy="17" r="4" fill="currentColor"/>
  </svg>;
}

function AnswerSheet() {
  return <svg aria-hidden="true" className={styles.art} viewBox="0 0 140 130">
    <g transform="rotate(12 70 65)">
      <rect x="25" y="22" width="79" height="96" rx="5"/>
      <rect x="34" y="12" width="79" height="96" rx="5" fill="var(--primary-soft)"/>
      <path d="M46 26h35" strokeWidth="4"/>
      {[42,59,76,93].map((y,i) => [0,1,2,3].map(j =>
        <circle key={y+j} cx={48+j*17} cy={y} r="4" fill={j === [1,3,0,2][i] ? "currentColor" : "none"}/>))}
    </g>
  </svg>;
}

export function LandingFeatures({ canEnter }: { canEnter: boolean }) {
  return <section className={styles.features} id="practica" aria-labelledby="practice-title">
    <h2 id="practice-title">Sigue tu ruta o <em>practica a tu ritmo.</em></h2>
    <div className={styles.modes}>
      {modes.map(({ title, copy, href, Icon, art }) => <article key={title}>
        <div>
          <Icon size={26}/>
          <h3>{canEnter ? <Link href={href}>{title}<ArrowRight size={18}/></Link> : title}</h3>
          <p>{copy}</p>
        </div>
        {art}
      </article>)}
    </div>
    <article className={styles.library}>
      <div>
        <h2>Trae <em>tus propios ensayos.</em></h2>
        <p>¿Quieres reforzar geometría? Importa un ensayo y elige solo esas preguntas en Práctica libre. El ensayo completo queda en la biblioteca de este navegador.</p>
        {canEnter && <Link href="/app/ensayos/importar">Importar ensayo <ArrowRight size={17}/></Link>}
      </div>
      <div className={styles.formats}>
        <FolderUp size={38} strokeWidth={1.6}/>
        <div><strong>.paessed</strong><strong>.zip</strong><strong>final.json</strong></div>
        <small>El ZIP debe incluir el archivo final.json.</small>
      </div>
    </article>
  </section>;
}

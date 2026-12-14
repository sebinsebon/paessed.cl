import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChartColumn, Check, Files, FileText, FolderUp, MousePointer2, Shapes, Waypoints, X, Zap } from "lucide-react";
import route from "../learning/route/route.module.css";
import s from "./features.module.css";

function RoutePreview() {
  return <div className={s.route} aria-hidden="true">
    {["Porcentajes", "Potencias y raíces enésimas", "Ecuaciones de primer grado"].map((title,i) =>
      <div key={title}>
        <span className={`${route.tactileNode} ${[route.completedNode,route.activeNode,""][i]}`}>{i ? i+1 : <Check/>}</span>
        <div><b>{title}</b><small>{i===2?"Álgebra y funciones":"Números"} · {i===1?"Refuerzo":"Repaso"}</small></div>
        <strong><Zap size={15} fill="currentColor"/>{i ? "Hasta 25" : "+20"} XP</strong>
      </div>)}
  </div>;
}

function ImportPreview() {
  return <div className={s.demo} aria-hidden="true">
    <div className={s.drop}><FolderUp size={34}/>Arrastra tu ensayo aquí</div>
    <div className={s.file}><FileText size={22}/>Ensayo M1.paessed<MousePointer2 fill="currentColor"/></div>
    <div className={s.question}>
      <small>Ensayo M1 · Pregunta 12</small>
      <b>Una mochila cuesta $20.000. Con un 15 % de descuento, ¿cuánto pagas?</b>
      {["$3.000", "$15.000", "$17.000", "$18.500"].map((value,i)=><span key={value}>{String.fromCharCode(65+i)}　{value}</span>)}
    </div>
  </div>;
}

export function LandingFeatures({ canEnter }: { canEnter: boolean }) {
  return <section className={s.features} id="practica" aria-labelledby="practice-title">
    <h2 id="practice-title">Sigue tu ruta o <em>practica a tu ritmo.</em></h2>
    <div className={s.grid}>
      <article className={s.learn}>
        <div><Waypoints/><h3>Aprender</h3>
          <p>Tu diagnóstico marca el inicio de la ruta. En cada nodo respondes 5 preguntas de repaso o refuerzo según tus resultados.</p>
          <p>Ganas 5 XP por cada pregunta nueva al completar la sesión. Cada 7 sesiones desbloqueas un cofre.</p>
        </div>
        <RoutePreview/>
      </article>
      <article>
        <Shapes/><h3>Práctica libre</h3>
        <p>Arma una sesión por año, tema o preguntas guardadas. Puedes combinar preguntas de varios ensayos.</p>
        <div className={s.sample}><small>Ejemplo de selección</small><div><span>Geometría</span><span>2025</span><span>Guardadas</span></div></div>
      </article>
      <article>
        <Files/><h3>Ensayos</h3>
        <p>Resuelve una prueba completa de M1. Puedes hacer una pausa y volver a la pregunta donde quedaste.</p>
        <div className={s.sample}><small>Ejemplo de ensayo en curso</small><b>32 de 65 preguntas</b><progress value="32" max="65"/></div>
      </article>
    </div>
    <section className={s.row}>
      <div><h2>Trae <em>tus propios ensayos.</em></h2>
        <ol>
          <li><b>Prepara el PDF de M1.</b> Adjunta también el solucionario si lo tienes.</li>
          <li><b>Convierte el archivo.</b> Entrega la <a href="https://github.com/sebinsebon/paes-importer-skill" target="_blank" rel="noreferrer">skill PAES Importer <ArrowUpRight size={14}/></a> completa y tus archivos a un asistente que pueda ejecutar código. Pídele que siga SKILL.md y genere el archivo .paessed.</li>
          <li><b>Impórtalo en Ensayos.</b> Arrastra el .paessed, revisa la vista previa y guárdalo en este navegador. También podrás usar sus preguntas en Práctica libre.</li>
        </ol>
        {canEnter && <Link href="/app/ensayos/importar">Importar ensayo <ArrowRight size={17}/></Link>}
      </div>
      <ImportPreview/>
    </section>
    <section className={s.row}>
      <div><ChartColumn/><h2>Descubre <em>qué reforzar.</em></h2>
        <p>En Inicio, abre un eje para ver tu dominio estimado y el detalle por subeje. Así puedes distinguir, por ejemplo, si necesitas repasar porcentajes o potencias.</p>
        <p>Después de cada ensayo, revisa las preguntas incorrectas y compara tu respuesta con la correcta cuando haya pauta.</p>
      </div>
      <div className={s.results}>
        <small>Ejemplo de progreso</small>
        <b>Números <span>75 %</span></b><progress value="75" max="100"/>
        <div>Porcentajes <span>6 de 10 correctas</span></div>
        <div>Potencias y raíces enésimas <span>9 de 10 correctas</span></div>
        <hr/><small>Ensayo M1 · Pregunta 12 · Porcentajes</small>
        <div><span><X size={16}/> Tu respuesta · A</span><b><Check size={16}/> Correcta · C</b></div>
        <p>Los $3.000 son el descuento. Al restarlos de $20.000, pagas $17.000.</p>
      </div>
    </section>
  </section>;
}

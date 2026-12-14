import Link from "next/link";
import { ArrowRight, ChartNoAxesCombined, ClipboardList, Files, PencilLine, Route, Target } from "lucide-react";
import styles from "./landing.module.css";

const modes = [
  { Icon: Route, title: "Aprender", href: "/app/aprender", detail: "Avanza de a 5 preguntas por sesión. La ruta se ajusta a tus resultados." },
  { Icon: PencilLine, title: "Práctica libre", href: "/app/playground", detail: "Elige el año, los temas o tus preguntas guardadas y practica a tu ritmo." },
  { Icon: ClipboardList, title: "Ensayos", href: "/app/ensayos", detail: "Resuelve las 65 preguntas de un ensayo de M1 o importa el tuyo." },
];

export function LandingFeatures({ canEnter }: { canEnter: boolean }) {
  return <section className={styles.features} id="practica" aria-labelledby="practice-title">
    <h2 id="practice-title">Practica como <em>te sirve a ti.</em></h2>
    <div className={styles.modes}>
      {modes.map(({ Icon, title, href, detail }) => <article key={title}>
        <Icon size={24}/>
        <h3>{canEnter ? <Link href={href}>{title} <ArrowRight size={16}/></Link> : title}</h3>
        <p>{detail}</p>
      </article>)}
    </div>
    <div className={styles.more}>
      <article className={styles.library}>
        <Files size={26}/>
        <h3>Trae tus propios ensayos</h3>
        <p>Importa un archivo <strong>.paessed</strong>, <strong>.zip</strong> o <strong>final.json</strong>. Se guarda en la biblioteca de este navegador para que también puedas usar sus preguntas en Práctica libre.</p>
        <small>Los archivos ZIP deben incluir un archivo final.json.</small>
      </article>
      <article>
        <Target size={22}/>
        <h3>Tu ruta de estudio</h3>
        <p>El diagnóstico identifica por dónde empezar. Las siguientes sesiones combinan repaso y refuerzo según tus respuestas.</p>
      </article>
      <article>
        <ChartNoAxesCombined size={22}/>
        <h3>Tu avance, eje por eje</h3>
        <p>Revisa tu dominio estimado en los cuatro ejes de M1 y decide qué temas practicar después.</p>
      </article>
    </div>
  </section>;
}

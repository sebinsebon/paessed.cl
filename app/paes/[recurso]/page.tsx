import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicMetadata } from "@/lib/seo";
import { M1_CURRICULUM_SOURCE, M1_ADMISSION_YEAR } from "@/lib/m1-curriculum";
import { resourcePages, publicAxes, isResourceKey, type ResourceKey } from "@/lib/public-resources";
import { MINI_EXAM, MINI_EXAM_2, EXTRA_PRACTICE, M1_GUIDES, FORMULA_EXTRAS } from "@/lib/m1-public-guides";
import { DEFAULT_EXAMS } from "@/lib/default-exams";
import { ResourceFrame, ResourceCard } from "@/components/public-resources/frame";
import { MiniExam } from "@/components/public-resources/mini-exam";
import { ScoreCalculator } from "@/components/public-resources/score-calculator";
import { GlassLink } from "@/components/public-resources/glass-link";
import { MathText } from "@/components/public-resources/math-text";
import { PracticeSolution } from "@/components/public-resources/practice-solution";
import styles from "@/components/public-resources/resources.module.css";

type Props = { params: Promise<{ recurso: string }> };
export function generateStaticParams() { return Object.keys(resourcePages).map(recurso => ({ recurso })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { recurso } = await params;
  if (!isResourceKey(recurso)) notFound();
  const page = resourcePages[recurso];
  return publicMetadata(`/paes/${recurso}`, `${page.title} | PAESSED`, page.description);
}
function AxisCards() {
  return <div className={styles.grid}>{publicAxes.map(axis => <ResourceCard key={axis.id} href={axis.href} title={axis.name} text={axis.description} />)}</div>;
}
function Format() {
  return <div className={styles.metrics}>
    <div className={styles.metric}><strong>65</strong><span>Preguntas</span></div>
    <div className={styles.metric}><strong>60</strong><span>Preguntas evaluadas</span></div>
    <div className={styles.metric}><strong>140 min</strong><span>Duración</span></div>
  </div>;
}
function CurriculumSource() {
  return <p className={styles.source}>Referencia: <a href={M1_CURRICULUM_SOURCE}>temario oficial M1, PAES Regular Admisión {M1_ADMISSION_YEAR}</a> (rendición 2026). Consulta el documento de tu proceso antes de rendir.</p>;
}
function HomeResources() {
  return <>
    <section><h2>¿Qué es la PAES M1?</h2><p>La prueba de Competencia Matemática 1 evalúa conocimientos matemáticos de enseñanza escolar aplicados a problemas. Debes interpretar y representar información, modelar situaciones, justificar resultados y resolver preguntas en diversos contextos.</p><div className="mt-5"><Format /></div></section>
    <section><h2>Explora los cuatro ejes</h2><AxisCards /></section>
    <section><h2>Prepara tu estudio</h2><div className={styles.grid}><ResourceCard href="/paes/temario-m1" title="Temario de M1" text="Revisa las 16 unidades y planifica qué repasar."/><ResourceCard href="/paes/ensayos-m1" title="Miniensayos PAES M1 gratis" text="Resuelve dos sets de 8 preguntas originales con corrección."/><ResourceCard href="/paes/ejercicios-m1" title="Ejercicios PAES resueltos" text="12 ejercicios con soluciones de los cuatro ejes."/><ResourceCard href="/paes/formulario-m1" title="Formulario de Matemática M1" text="Repasa fórmulas y reglas importantes antes de practicar."/><ResourceCard href="/paes/simulador-puntaje" title="Simulador de puntaje" text="Consulta la escala de referencia según tus respuestas correctas."/></div></section>
    <section><h2>Cómo organizar tu preparación</h2><ol><li>Elige una unidad y revisa su fórmula, ejemplo y ejercicio.</li><li>Practica sin mirar la solución; registra qué error cometiste y vuelve a intentarlo.</li><li>Resuelve preguntas de varios ejes con tiempo limitado y compara tu progreso.</li></ol></section>
    <CurriculumSource/>
  </>;
}
function Temario() {
  return <>
    <section><h2>Formato de la prueba</h2><Format/><p className="mt-4">La referencia publicada corresponde a Admisión {M1_ADMISSION_YEAR}. Los temas se organizan en cuatro ejes; no todos tienen que aparecer en una misma prueba. Para una rendición posterior, comprueba el nuevo temario oficial cuando esté disponible.</p></section>
    <section><h2>Las 16 unidades temáticas</h2><div className={styles.grid}>{publicAxes.map(axis => <div key={axis.id} className={styles.panel}><h3><Link href={axis.href} className={styles.inlineLink}>{axis.name}</Link></h3><ul>{axis.units.map(unit => <li key={unit.id}><Link className={styles.inlineLink} href={`${axis.href}#${unit.id}`}>{unit.name}</Link></li>)}</ul></div>)}</div></section>
    <section><h2>Qué habilidades debes practicar</h2><ul><li>Resolver problemas: elegir y aplicar una estrategia matemática.</li><li>Modelar: convertir situaciones en relaciones, ecuaciones o expresiones.</li><li>Representar: pasar entre gráficos, tablas, fórmulas y descripciones.</li><li>Argumentar: analizar afirmaciones y justificar conclusiones.</li></ul></section>
    <CurriculumSource/>
  </>;
}
function Ensayos() {
  return <>
    <MiniExam id="mini-1" title="Miniensayo 1 · 8 preguntas" questions={MINI_EXAM}/>
    <details className={styles.examAccordion}><summary>Miniensayo 2 · 8 preguntas nuevas</summary><MiniExam id="mini-2" title="Segundo miniensayo PAES M1" questions={MINI_EXAM_2}/></details>
    <section className={styles.panel}><h2>Más ensayos en PAESSED</h2><p>Si quieres practicar ensayos de pruebas anteriores, corregir errores y guardar tu progreso, PAESSED incluye {DEFAULT_EXAMS.length} paquetes de estudio. Crea una cuenta gratis para acceder a la biblioteca; no necesitas comprar ensayos.</p><ul className="mt-3">{DEFAULT_EXAMS.filter(exam => exam.id.startsWith("m1-")).map(exam => <li key={exam.id}>{exam.title} · {exam.questionCount} preguntas</li>)}</ul><div className="mt-5"><GlassLink href="/app/ensayos" primary>Ir a mi biblioteca de ensayos</GlassLink></div></section>
    <section><h2>Cómo aprovechar un ensayo</h2><p>En una práctica completa, reserva tiempo para volver a preguntas difíciles. Revisa los errores por subeje y no únicamente el puntaje. Las 16 preguntas gratuitas de esta página son originales y sirven como práctica breve; no son una prueba oficial.</p></section>
    <Link className={styles.inlineLink} href="/paes/simulador-puntaje">Consultar la escala de puntaje M1 para una prueba completa</Link>
  </>;
}
function Simulador() {
  return <><ScoreCalculator/><section><h2>Cómo interpretar tu resultado</h2><p>La PAES M1 tiene 65 preguntas, de las que 60 se usan para calcular el puntaje. La equivalencia de correctas y puntaje varía según la versión de la prueba. Si no sabes cuáles preguntas cuentan, no puedes determinar el puntaje oficial solo con el total de aciertos.</p><p className="mt-3">Usa el simulador como referencia de estudio y consulta los resultados oficiales de tu proceso cuando se publiquen.</p></section><section><h2>Mejora tu preparación</h2><AxisCards/></section><Link className={styles.inlineLink} href="/paes/ensayos-m1">Practicar con el miniensayo</Link></>;
}
function Exercises() {
  return <>
    <section><h2>Ejercicios de Matemática M1 por eje</h2><p>Intenta resolverlos antes de abrir cada solución. Si tienes dudas, busca la guía del contenido y vuelve a intentarlo.</p><nav aria-label="Ir a ejercicios por eje" className={styles.anchorList}>{publicAxes.map(axis => <a key={axis.id} href={`#${axis.slug}`}>{axis.name}</a>)}</nav></section>
    {publicAxes.map(axis => <section className={styles.lesson} key={axis.id} id={axis.slug}><h2>{axis.name}</h2><Link className={styles.inlineLink} href={axis.href}>Repasar la guía de {axis.name.toLowerCase()}</Link>{EXTRA_PRACTICE[axis.id].map((question,i) => <PracticeSolution key={i} question={question} title={`Ejercicio ${i+1}`}/>)}</section>)}
    <Link className={styles.inlineLink} href="/paes/ensayos-m1">Practicar con un miniensayo online</Link>
  </>;
}
function FormulaSheet() {
  return <>
    <section><h2>Fórmulas y reglas útiles para estudiar M1</h2><p>Consulta esta hoja de repaso por unidad temática. No es un formulario oficial del DEMRE ni reemplaza la comprensión de los contenidos. Las guías explican cuándo aplicar cada regla.</p></section>
    {publicAxes.map(axis => <section key={axis.id}><h2>{axis.name}</h2><div className={styles.grid}>{axis.units.map(unit => <article key={unit.id} className={styles.panel}><h3>{unit.name}</h3><p className={styles.rule}><MathText text={M1_GUIDES[unit.id].rule}/></p>{FORMULA_EXTRAS[unit.id] && <p className={styles.rule}><MathText text={FORMULA_EXTRAS[unit.id]!}/></p>}<p><strong>Ejemplo: </strong><MathText text={M1_GUIDES[unit.id].example}/></p><Link className={styles.inlineLink} href={`${axis.href}#${unit.id}`}>Ver guía y ejercicio</Link></article>)}</div></section>)}
    <CurriculumSource/><Link className={styles.inlineLink} href="/paes/ejercicios-m1">Aplicar las fórmulas en ejercicios resueltos</Link>
  </>;
}
const contents: Record<ResourceKey, () => React.ReactNode> = { "matematica-m1": HomeResources, "temario-m1": Temario, "ensayos-m1": Ensayos, "simulador-puntaje": Simulador, "ejercicios-m1": Exercises, "formulario-m1": FormulaSheet };
export default async function ResourcePage({ params }: Props) {
  const { recurso } = await params;
  if (!isResourceKey(recurso)) notFound();
  const page = resourcePages[recurso];
  const Content = contents[recurso];
  return <ResourceFrame title={page.title} description={page.description} active={recurso}><Content /></ResourceFrame>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { M1_CURRICULUM_SOURCE, M1_ADMISSION_YEAR } from "@/lib/m1-curriculum";
import { publicMetadata } from "@/lib/seo";
import { publicAxes, axisBySlug } from "@/lib/public-resources";
import { M1_GUIDES } from "@/lib/m1-public-guides";
import { ResourceFrame, ResourceCard, StudyCallout } from "@/components/public-resources/frame";
import styles from "@/components/public-resources/resources.module.css";

type Props = { params: Promise<{ eje: string }> };
export function generateStaticParams() { return publicAxes.map(axis => ({ eje: axis.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const axis = axisBySlug((await params).eje);
  if (!axis) notFound();
  return publicMetadata(axis.href, `${axis.name} PAES M1: guía y ejercicios | PAESSED`, axis.description);
}
export default async function AxisPage({ params }: Props) {
  const axis = axisBySlug((await params).eje);
  if (!axis) notFound();
  return <ResourceFrame title={`${axis.name} · PAES M1`} description={axis.description}>
    <section><h2>Contenidos de la guía</h2><nav aria-label="Unidades del eje" className={styles.anchorList}>{axis.units.map(unit => <a key={unit.id} href={`#${unit.id}`}>{unit.name}</a>)}</nav></section>
    <div className={styles.lessons}>{axis.units.map(unit => {
      const lesson = M1_GUIDES[unit.id], q = lesson.practice;
      return <section className={styles.lesson} id={unit.id} key={unit.id}>
        <h2>{unit.name}</h2><p>{lesson.overview}</p><p className={styles.rule}><strong>Idea clave: </strong>{lesson.rule}</p><h3>Ejemplo resuelto</h3><p>{lesson.example}</p><p><strong>Error común:</strong> {lesson.mistake}</p>
        <div className={styles.practice}><h3>Ejercicio de práctica</h3><p>{q.prompt}</p><ol>{q.options.map(option => <li key={option}>{option}</li>)}</ol><details><summary>Ver solución</summary><p><strong>Alternativa {String.fromCharCode(65 + q.answer)}.</strong> {q.explanation}</p></details></div>
      </section>;
    })}</div>
    <p className={styles.source}>Guía y ejercicios originales de PAESSED. Unidades alineadas al <a href={M1_CURRICULUM_SOURCE}>temario oficial de Admisión {M1_ADMISSION_YEAR}</a>.</p>
    <section><h2>Continúa con otros ejes</h2><div className={styles.grid}>{publicAxes.filter(item => item.id !== axis.id).map(item => <ResourceCard key={item.id} href={item.href} title={item.name} text={item.description}/>)}</div></section>
    <Link className={styles.inlineLink} href="/paes/ensayos-m1">Probar el miniensayo</Link><StudyCallout/>
  </ResourceFrame>;
}

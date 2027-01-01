import { M1_AXES, type M1AxisId } from "./m1-curriculum";
import { AXIS_INTROS } from "./m1-public-guides";

export const resourcePages = {
  "matematica-m1": { title: "PAES Matemática M1: preuniversitario gratis", nav: "Matemática M1", description: "Prepara la PAES M1 en Chile con guías por eje, ejercicios resueltos, miniensayos online y un simulador de puntaje gratuitos." },
  "temario-m1": { title: "Temario PAES Matemática M1", nav: "Temario M1", description: "Revisa los cuatro ejes y las 16 unidades de Matemática M1 según el temario de referencia de Admisión 2027, con enlaces a cada guía." },
  "ensayos-m1": { title: "Ensayos PAES Matemática M1 gratis", nav: "Ensayos M1", description: "Resuelve dos miniensayos PAES M1 online gratis: 16 preguntas originales, corrección y respuestas explicadas, sin registro." },
  "ejercicios-m1": { title: "Ejercicios PAES M1 resueltos gratis", nav: "Ejercicios M1", description: "Practica 12 ejercicios originales de Matemática M1 con respuestas y soluciones explicadas, organizados por eje del temario PAES." },
  "formulario-m1": { title: "Formulario PAES M1: fórmulas de Matemática", nav: "Fórmulas M1", description: "Repasa fórmulas y reglas de números, álgebra, geometría, probabilidad y estadística para la PAES M1, con ejemplos y guías gratuitas." },
  "simulador-puntaje": { title: "Simulador de puntaje PAES M1", nav: "Simulador de puntaje", description: "Calcula tu puntaje PAES M1 estimado con la tabla de conversión oficial DEMRE de Invierno Admisión 2027 y revisa cómo interpretarlo." },
} as const;
export type ResourceKey = keyof typeof resourcePages;
export function isResourceKey(key: string): key is ResourceKey {
  return Object.hasOwn(resourcePages, key);
}

const axisSlugs = { numeros: "numeros", algebra: "algebra", geometria: "geometria", datos: "probabilidad" } as const satisfies Record<M1AxisId, string>;
export const publicAxes = M1_AXES.map(axis => ({
  ...axis,
  slug: axisSlugs[axis.id],
  href: `/paes/m1/${axisSlugs[axis.id]}` as const,
  description: AXIS_INTROS[axis.id],
}));
export function axisBySlug(slug: string) { return publicAxes.find(axis => axis.slug === slug); }

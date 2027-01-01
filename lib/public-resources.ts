import { M1_AXES, type M1AxisId } from "./m1-curriculum";
import { AXIS_INTROS } from "./m1-public-guides";

export const resourcePages = {
  "matematica-m1": { title: "Prepara la PAES de Matemática M1", nav: "Matemática M1", description: "Estudia gratis para la PAES M1 con guías por eje, ejercicios resueltos, un miniensayo y un simulador de puntaje." },
  "temario-m1": { title: "Temario PAES Matemática M1", nav: "Temario M1", description: "Revisa los cuatro ejes y las 16 unidades de Matemática M1 según el temario de referencia de Admisión 2027, con enlaces a cada guía." },
  "ensayos-m1": { title: "Ensayos PAES Matemática M1 gratis", nav: "Ensayos M1", description: "Practica con un miniensayo de 8 preguntas originales de Matemática M1 sin cuenta y revisa las soluciones explicadas." },
  "simulador-puntaje": { title: "Simulador de puntaje PAES M1", nav: "Simulador de puntaje", description: "Estima tu puntaje de Matemática M1 según tus respuestas correctas, usando la tabla oficial DEMRE de Invierno Admisión 2027." },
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

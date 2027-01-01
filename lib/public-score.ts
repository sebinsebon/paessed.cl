// Datos numéricos de la tabla DEMRE: PAES de Invierno, Admisión 2027.
// Índice = respuestas correctas de las 60 preguntas que computan.
export const SCORE_SOURCE = "https://portaldemre.demre.cl/paes/factores-seleccion/tabla-transformacion-puntajes-paes-invierno-p2027-m1";
export const M1_SCORE_REFERENCE = [
  100,173,196,216,236,255,273,290,305,318,331,345,360,375,389,399,
  408,417,426,438,452,467,480,490,498,504,511,519,530,543,558,571,
  582,590,597,603,611,622,635,650,664,676,685,694,704,716,730,746,
  761,775,789,804,821,840,860,880,903,927,955,986,1000,
] as const;
export function estimateM1Score(correct: number) {
  return Number.isInteger(correct) && correct >= 0 && correct < M1_SCORE_REFERENCE.length ? M1_SCORE_REFERENCE[correct] : null;
}

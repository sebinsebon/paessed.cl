// Original explanatory material and practice problems. The unit IDs match the
// existing M1 curriculum; no exercise from a private imported exam is exposed.
import type { M1UnitId, M1AxisId } from "./m1-curriculum";

export type PracticeQuestion = { prompt: string; options: readonly [string, string, string, string]; answer: 0 | 1 | 2 | 3; explanation: string };
type Lesson = { overview: string; rule: string; example: string; mistake: string; practice: PracticeQuestion };
export const M1_GUIDES = {
  "numeros-enteros-racionales": {
    overview: "Trabaja con enteros, fracciones y decimales para representar saldos, temperaturas y cantidades. Ordena las operaciones antes de calcular y compara fracciones con un denominador común.",
    rule: "a/b + c/d = (ad + bc)/(bd), si b y d no son cero. Para dividir por una fracción no nula, multiplica por su inversa.",
    example: "1/2 + 3/4 = 2/4 + 3/4 = 5/4. Si una temperatura de −3 °C sube 7 °C, termina en 4 °C.",
    mistake: "No sumes numeradores y denominadores por separado. Una fracción negativa con mayor valor absoluto es menor.",
    practice: { prompt: "Una botella contiene 3/4 L. Se utilizan 2/5 L. ¿Cuánto queda?", options: ["1/9 L", "7/20 L", "1/20 L", "5/9 L"], answer: 1, explanation: "3/4 − 2/5 = 15/20 − 8/20 = 7/20 L." },
  },
  porcentaje: {
    overview: "Un porcentaje expresa una parte de cada cien. Distingue entre encontrar una parte, calcular un porcentaje de cambio y recuperar la cantidad original.",
    rule: "Parte = total × p/100. Un aumento de p % multiplica por 1 + p/100; un descuento por 1 − p/100.",
    example: "Una mochila de $24.000 con 15 % de descuento cuesta $24.000 × 0,85 = $20.400.",
    mistake: "Dos descuentos sucesivos de 10 % no suman 20 %: multiplicar 0,9 por 0,9 da 0,81.",
    practice: { prompt: "Un precio sube de $16.000 a $20.000. ¿En qué porcentaje aumentó?", options: ["20 %", "4 %", "25 %", "125 %"], answer: 2, explanation: "La diferencia es $4.000 y se divide por el precio inicial: 4.000/16.000 × 100 = 25 %." },
  },
  "potencias-raices-enesimas": {
    overview: "Las potencias permiten expresar multiplicaciones repetidas y las raíces deshacen una potencia. Es importante distinguir la base de un exponente y considerar cuándo una raíz real está definida.",
    rule: "Para una base positiva, aᵐ · aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁻ⁿ = 1/aⁿ. La raíz cuadrada principal es no negativa.",
    example: "2³ · 2⁴ = 2⁷ = 128. √72 = √(36 · 2) = 6√2.",
    mistake: "√(a + b) no se puede separar como √a + √b en general; tampoco se suman exponentes si las bases son distintas.",
    practice: { prompt: "¿Cuál es el valor de (3²)³ / 3⁴?", options: ["3", "9", "27", "81"], answer: 1, explanation: "(3²)³ = 3⁶; al dividir por 3⁴ queda 3² = 9." },
  },
  "expresiones-algebraicas": {
    overview: "Una expresión con letras representa cantidades variables. Reduce términos del mismo tipo y usa la distributividad para desarrollar o factorizar.",
    rule: "a(b + c) = ab + ac. (a + b)² = a² + 2ab + b².",
    example: "3(x + 2) − 2x = 3x + 6 − 2x = x + 6. Factorizar 6x + 9 da 3(2x + 3).",
    mistake: "No confundas x + x = 2x con x · x = x². El término del medio no desaparece al elevar un binomio al cuadrado.",
    practice: { prompt: "¿Qué expresión es equivalente a 2(3x − 4) + 5x?", options: ["6x − 3", "11x − 8", "11x − 4", "6x + 1"], answer: 1, explanation: "Distribuye: 6x − 8 + 5x. Al reunir términos semejantes obtienes 11x − 8." },
  },
  proporcionalidad: {
    overview: "Dos magnitudes son directamente proporcionales cuando su cociente permanece constante; son inversamente proporcionales cuando su producto permanece constante.",
    rule: "Directa: y = kx. Inversa: xy = k. Identifica la magnitud que permanece fija antes de aplicar una proporción.",
    example: "Si 3 cuadernos cuestan $4.500, cada uno cuesta $1.500 y 5 cuestan $7.500. Si 4 máquinas tardan 6 horas en una tarea, 8 iguales tardan 3 horas.",
    mistake: "Que dos cantidades crezcan juntas no demuestra proporcionalidad directa; comprueba el cociente.",
    practice: { prompt: "Cinco trabajadores iguales terminan una tarea en 12 días. Al mismo ritmo, ¿cuánto demoran 8 trabajadores?", options: ["19,2 días", "7,5 días", "9 días", "8 días"], answer: 1, explanation: "Se conservan 5 × 12 = 60 jornadas de trabajo. Al dividir 60 entre 8 se obtienen 7,5 días." },
  },
  "ecuaciones-inecuaciones-primer-grado": {
    overview: "Una ecuación busca valores que hacen verdadera una igualdad; una inecuación describe un conjunto de valores que cumplen una desigualdad.",
    rule: "Aplica la misma operación a ambos lados. Al multiplicar o dividir una desigualdad por un número negativo, invierte el signo.",
    example: "3x + 5 = 17 implica 3x = 12, luego x = 4. En −2x < 6, dividir por −2 da x > −3.",
    mistake: "Si divides una desigualdad por un negativo sin cambiar su sentido, obtienes el conjunto incorrecto.",
    practice: { prompt: "¿Qué valores satisfacen 4x − 7 ≤ 9?", options: ["x ≥ 4", "x ≤ 4", "x ≤ 1/2", "x ≥ 1/2"], answer: 1, explanation: "Suma 7 en ambos miembros: 4x ≤ 16. Divide por 4, que es positivo: x ≤ 4." },
  },
  "sistemas-ecuaciones-lineales-2x2": {
    overview: "Un sistema de dos ecuaciones lineales permite encontrar dos cantidades desconocidas que satisfacen ambas condiciones. Puedes resolverlo por sustitución o eliminación.",
    rule: "Suma o resta ecuaciones para eliminar una incógnita; sustituye el resultado en una de las ecuaciones y verifica ambas.",
    example: "Si x + y = 10 y x − y = 2, al sumar obtienes 2x = 12, por tanto x = 6 e y = 4.",
    mistake: "Resolver solo una igualdad no basta; comprueba el par en las dos.",
    practice: { prompt: "En una caja hay 12 monedas de $100 y $500 que suman $3.200. ¿Cuántas monedas de $500 hay?", options: ["4", "5", "6", "7"], answer: 1, explanation: "Sea x el número de monedas de $500; 500x + 100(12 − x) = 3.200. Entonces 400x = 2.000 y x = 5." },
  },
  "funcion-lineal-afin": {
    overview: "Una función afín describe una tasa de cambio constante y un valor inicial. Si el valor inicial es cero, corresponde a una función lineal.",
    rule: "f(x) = mx + b; m = (y₂ − y₁)/(x₂ − x₁), con x₂ distinto de x₁. b = f(0).",
    example: "Un viaje cuesta $900 más $350 por kilómetro. Su precio es f(x) = 350x + 900; a 4 km cuesta $2.300.",
    mistake: "No confundas la pendiente con la ordenada al origen; una tarifa inicial distinta de cero no es proporcionalidad directa.",
    practice: { prompt: "Una recta pasa por (1, 5) y (3, 11). ¿Cuál es su pendiente?", options: ["2", "3", "6", "8"], answer: 1, explanation: "La pendiente es (11 − 5)/(3 − 1) = 6/2 = 3." },
  },
  "funcion-cuadratica": {
    overview: "Una función cuadrática representa una parábola. Reconoce sus raíces, su vértice y su orientación para interpretar máximos, mínimos y problemas de área.",
    rule: "f(x) = ax² + bx + c, a ≠ 0. El eje de simetría es x = −b/(2a); si a > 0 el vértice es un mínimo.",
    example: "f(x) = x² − 6x + 8 = (x − 2)(x − 4). Sus raíces son 2 y 4; el vértice está en (3, −1).",
    mistake: "El valor de x en el vértice no es el valor máximo o mínimo; evalúa la función allí para obtener la altura.",
    practice: { prompt: "¿En qué valor de x alcanza su máximo f(x) = −x² + 8x + 1?", options: ["−4", "1", "4", "8"], answer: 2, explanation: "Como a = −1 la parábola abre hacia abajo. El eje es x = −8/(−2) = 4." },
  },
  "figuras-geometricas": {
    overview: "Identifica la figura y las medidas necesarias. El perímetro mide el contorno, y el área la superficie. En triángulos rectángulos, Pitágoras relaciona catetos e hipotenusa.",
    rule: "Triángulo: A = bh/2. Círculo: A = πr², P = 2πr. Triángulo rectángulo: c² = a² + b².",
    example: "Un triángulo rectángulo con catetos de 6 y 8 cm tiene hipotenusa √(36 + 64) = 10 cm y área 24 cm².",
    mistake: "No uses el diámetro como radio; divide por dos antes de calcular el área circular.",
    practice: { prompt: "Un trapecio tiene bases de 6 y 10 cm y altura 4 cm. ¿Cuál es su área?", options: ["16 cm²", "32 cm²", "40 cm²", "64 cm²"], answer: 1, explanation: "El área es el promedio de las bases por la altura: (6 + 10)/2 × 4 = 32 cm²." },
  },
  "cuerpos-geometricos": {
    overview: "Distingue área de la superficie, medida en unidades cuadradas, y volumen, medido en unidades cúbicas. Un cilindro tiene dos bases circulares y una superficie lateral.",
    rule: "Cilindro: V = πr²h; área total = 2πr² + 2πrh. Prisma rectangular: V = largo × ancho × alto.",
    example: "Un cilindro de radio 3 cm y altura 5 cm tiene volumen 45π cm³ y superficie lateral 30π cm².",
    mistake: "Un recipiente abierto no tiene la misma superficie que uno cerrado; cuenta solo las caras que existen.",
    practice: { prompt: "¿Cuál es el área lateral de un cilindro de radio 4 cm y altura 6 cm?", options: ["24π cm²", "48π cm²", "96π cm²", "80π cm²"], answer: 1, explanation: "El manto de un cilindro se despliega como un rectángulo de base 2πr y altura h: 2π × 4 × 6 = 48π cm²." },
  },
  "transformaciones-isometricas": {
    overview: "Las traslaciones, rotaciones y reflexiones conservan las distancias. Para resolver preguntas en el plano cartesiano, sigue el cambio de cada coordenada.",
    rule: "Traslación (a,b): (x+a,y+b). Reflexión en el eje x: (x,−y). Rotación de 180° alrededor del origen: (−x,−y).",
    example: "Al rotar (2, −5) 180° alrededor del origen se obtiene (−2, 5). Al desplazarlo por (3, 1), se obtiene (5, −4).",
    mistake: "No confundas reflexión con rotación: reflejar en el eje x cambia solamente el signo de y.",
    practice: { prompt: "Se gira el punto (−3, 4) 90° en sentido antihorario alrededor del origen. ¿Dónde queda?", options: ["(4, 3)", "(−4, −3)", "(3, −4)", "(−3, −4)"], answer: 1, explanation: "Una rotación antihoraria de 90° transforma (x,y) en (−y,x), por lo que queda (−4,−3)." },
  },
  "semejanza-proporcionalidad-figuras": {
    overview: "Las figuras semejantes conservan sus ángulos y las razones entre lados correspondientes. Utiliza factores de escala para planos, mapas y maquetas.",
    rule: "Si las longitudes cambian por un factor k > 0, los perímetros cambian por k y las áreas por k².",
    example: "En una escala 1:100, 3 cm en el plano equivalen a 300 cm, es decir, 3 m reales.",
    mistake: "El área no aumenta con el mismo factor que los lados; si duplicas las longitudes, cuadruplicas el área.",
    practice: { prompt: "Dos triángulos semejantes tienen lados correspondientes de 4 y 10 cm. Si el menor tiene área 12 cm², ¿cuánto mide el área del mayor?", options: ["30 cm²", "75 cm²", "48 cm²", "120 cm²"], answer: 1, explanation: "El factor lineal es 10/4 = 2,5. El área se multiplica por 2,5² = 6,25: 12 × 6,25 = 75 cm²." },
  },
  "representacion-datos-tablas-graficos": {
    overview: "Lee primero los títulos, las unidades, las escalas y los totales de una tabla o gráfico. Diferencia frecuencia absoluta, proporción y promedio.",
    rule: "Frecuencia relativa = frecuencia absoluta/total. Media = suma de valores/número de datos; en una tabla, pondera por frecuencia.",
    example: "Si 12 de 30 estudiantes prefieren fútbol, su frecuencia relativa es 12/30 = 0,4 = 40 %.",
    mistake: "Una barra más alta no implica mayor porcentaje si estás comparando grupos con totales distintos.",
    practice: { prompt: "Cuatro estudiantes leyeron 1 libro, seis leyeron 2 y dos leyeron 4. ¿Cuál fue la media de libros?", options: ["2", "2,5", "3", "4"], answer: 0, explanation: "Hay 12 estudiantes y 4×1 + 6×2 + 2×4 = 24 libros. La media es 24/12 = 2." },
  },
  "medidas-posicion": {
    overview: "Ordena los datos antes de identificar la mediana, los cuartiles o los percentiles. Un diagrama de caja resume valores de posición y dispersión.",
    rule: "Q₂ es la mediana; Q₁ y Q₃ delimitan aproximadamente el 50 % central. Rango intercuartílico = Q₃ − Q₁.",
    example: "En los datos ordenados 2, 5, 7, 8 y 11, la mediana es 7. Si Q₁ = 4 y Q₃ = 10, el rango intercuartílico es 6.",
    mistake: "El percentil 80 no significa un puntaje de 80: describe una posición en una distribución de datos. Sigue la convención de cálculo indicada en el problema.",
    practice: { prompt: "En un diagrama de caja, Q₁ = 15, mediana = 21 y Q₃ = 29. ¿Cuál es el rango intercuartílico?", options: ["6", "14", "8", "44"], answer: 1, explanation: "Rango intercuartílico = Q₃ − Q₁ = 29 − 15 = 14." },
  },
  "reglas-probabilidades": {
    overview: "Calcula la posibilidad de eventos y distingue entre unión, intersección e independencia. Si las opciones son equiprobables, cuenta casos favorables y posibles.",
    rule: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Si los eventos son independientes, P(A ∩ B) = P(A)P(B).",
    example: "Al lanzar una moneda equilibrada dos veces, la probabilidad de dos caras es 1/2 × 1/2 = 1/4.",
    mistake: "Sin reposición, las probabilidades pueden cambiar entre extracciones. No multipliques probabilidades como si siempre fueran independientes.",
    practice: { prompt: "Hay 3 fichas rojas y 2 azules. Se sacan dos sin reposición. ¿Cuál es la probabilidad de que ambas sean rojas?", options: ["9/25", "3/10", "2/5", "1/5"], answer: 1, explanation: "P(primera roja) = 3/5; quedan 2 rojas entre 4. Multiplica 3/5 × 2/4 = 3/10." },
  },
} satisfies Record<M1UnitId, Lesson>;

export const AXIS_INTROS = {
  numeros: "Domina las operaciones con números, fracciones, cambios porcentuales y potencias. Son herramientas que aparecen también en problemas de otras unidades.",
  algebra: "Aprende a transformar expresiones, modelar relaciones y resolver ecuaciones. Conecta las fórmulas con situaciones y gráficos.",
  geometria: "Practica el cálculo de áreas y volúmenes, el uso de escalas y las transformaciones en el plano cartesiano.",
  datos: "Interpreta información, compara distribuciones y calcula probabilidades. Trabaja con cantidades y condiciones, no solo con fórmulas.",
} satisfies Record<M1AxisId, string>;

export const MINI_EXAM: PracticeQuestion[] = [
  { prompt: "Un almacén vende 5 kg de arroz a $6.250. ¿Cuánto cuestan 8 kg al mismo precio por kilo?", options: ["$8.000", "$9.250", "$10.000", "$12.500"], answer: 2, explanation: "Cada kg cuesta $1.250; 8 × 1.250 = $10.000." },
  { prompt: "Una cantidad de 320 disminuye un 25 %. ¿Cuál es su nuevo valor?", options: ["80", "240", "295", "400"], answer: 1, explanation: "Queda el 75 %: 320 × 0,75 = 240." },
  { prompt: "Si f(x) = 4x − 3, ¿cuánto vale f(−2)?", options: ["−11", "−5", "5", "11"], answer: 0, explanation: "4(−2) − 3 = −8 − 3 = −11." },
  { prompt: "¿Cuál es la solución de 5(x − 2) = 20?", options: ["2", "4", "6", "10"], answer: 2, explanation: "Divide por 5: x − 2 = 4. Suma 2: x = 6." },
  { prompt: "Una habitación rectangular mide 3,5 m de ancho y 4 m de largo. ¿Cuál es su área?", options: ["7,5 m²", "14 m²", "15 m²", "28 m²"], answer: 1, explanation: "Área = largo × ancho = 4 × 3,5 = 14 m²." },
  { prompt: "Un cubo de arista 5 cm tiene un volumen de:", options: ["25 cm³", "75 cm³", "100 cm³", "125 cm³"], answer: 3, explanation: "El volumen es 5³ = 125 cm³." },
  { prompt: "Una muestra de tiempos en minutos es 4, 7, 8, 10, 16. ¿Cuál es su mediana?", options: ["7", "8", "9", "10"], answer: 1, explanation: "La mediana es el tercer dato de los cinco ordenados: 8." },
  { prompt: "Una bolsa tiene 6 fichas verdes, 3 blancas y 1 negra. Se extrae una al azar. ¿Qué probabilidad hay de obtener blanca o negra?", options: ["1/10", "3/10", "2/5", "3/5"], answer: 2, explanation: "Son eventos excluyentes: hay 3 + 1 = 4 casos favorables entre 10, por tanto 4/10 = 2/5." },
];

// Original explanatory material and practice problems. The unit IDs match the
// existing M1 curriculum; no exercise from a private imported exam is exposed.
import type { M1UnitId, M1AxisId } from "./m1-curriculum";

export type PracticeQuestion = { prompt: string; options: readonly [string, string, string, string]; answer: 0 | 1 | 2 | 3; explanation: string };
type Lesson = { overview: string; rule: string; example: string; mistake: string; practice: PracticeQuestion };
export const M1_GUIDES = {
  "numeros-enteros-racionales": {
    overview: "Trabaja con enteros, fracciones y decimales para representar saldos, temperaturas y cantidades. Ordena las operaciones antes de calcular y compara fracciones con un denominador común.",
    rule: "\\(\\frac{a}{b}+\\frac{c}{d}=\\frac{ad+bc}{bd}\\), si b y d no son cero. Para dividir por una fracción no nula, multiplica por su inversa.",
    example: "\\(\\frac12+\\frac34=\\frac24+\\frac34=\\frac54\\). Si una temperatura de −3 °C sube 7 °C, termina en 4 °C.",
    mistake: "No sumes numeradores y denominadores por separado. Una fracción negativa con mayor valor absoluto es menor.",
    practice: { prompt: "Una botella contiene \\(\\frac{3}{4}\\) L. Se utilizan \\(\\frac{2}{5}\\) L. ¿Cuánto queda?", options: ["\\(\\frac{1}{9}\\) L", "\\(\\frac{7}{20}\\) L", "\\(\\frac{1}{20}\\) L", "\\(\\frac{5}{9}\\) L"], answer: 1, explanation: "\\(\\frac34-\\frac25=\\frac{15}{20}-\\frac8{20}=\\frac7{20}\\) L." },
  },
  porcentaje: {
    overview: "Un porcentaje expresa una parte de cada cien. Distingue entre encontrar una parte, calcular un porcentaje de cambio y recuperar la cantidad original.",
    rule: "\\(\\text{Parte}=\\text{total}\\cdot\\frac{p}{100}\\). Un aumento de p % multiplica por \\(1+\\frac{p}{100}\\); un descuento por \\(1-\\frac{p}{100}\\).",
    example: "Una mochila de $24.000 con 15 % de descuento cuesta $24.000 × 0,85 = $20.400.",
    mistake: "Dos descuentos sucesivos de 10 % no suman 20 %: multiplicar 0,9 por 0,9 da 0,81.",
    practice: { prompt: "Un precio sube de $16.000 a $20.000. ¿En qué porcentaje aumentó?", options: ["20 %", "4 %", "25 %", "125 %"], answer: 2, explanation: "La diferencia es $4.000 y se divide por el precio inicial: \\(\\frac{4000}{16000}\\cdot100=25\\%\\)." },
  },
  "potencias-raices-enesimas": {
    overview: "Las potencias permiten expresar multiplicaciones repetidas y las raíces deshacen una potencia. Es importante distinguir la base de un exponente y considerar cuándo una raíz real está definida.",
    rule: "Para una base positiva, \\(a^m\\cdot a^n=a^{m+n}\\); \\((a^m)^n=a^{mn}\\); \\(a^{-n}=\\frac1{a^n}\\). La raíz cuadrada principal es no negativa.",
    example: "\\(2^3\\cdot2^4=2^7=128\\). \\(\\sqrt{72}=\\sqrt{36\\cdot2}=6\\sqrt2\\).",
    mistake: "\\(\\sqrt{a+b}\\) no se puede separar como \\(\\sqrt a+\\sqrt b\\) en general; tampoco se suman exponentes si las bases son distintas.",
    practice: { prompt: "¿Cuál es el valor de \\(\\frac{(3^2)^3}{3^4}\\)?", options: ["3", "9", "27", "81"], answer: 1, explanation: "\\((3^2)^3=3^6\\); al dividir por \\(3^4\\) queda \\(3^2=9\\)." },
  },
  "expresiones-algebraicas": {
    overview: "Una expresión con letras representa cantidades variables. Reduce términos del mismo tipo y usa la distributividad para desarrollar o factorizar.",
    rule: "\\(a(b+c)=ab+ac\\). \\((a+b)^2=a^2+2ab+b^2\\).",
    example: "\\(3(x+2)-2x=3x+6-2x=x+6\\). Factorizar \\(6x+9\\) da \\(3(2x+3)\\).",
    mistake: "No confundas \\(x+x=2x\\) con \\(x\\cdot x=x^2\\). El término del medio no desaparece al elevar un binomio al cuadrado.",
    practice: { prompt: "¿Qué expresión es equivalente a \\(2(3x-4)+5x\\)?", options: ["\\(6x-3\\)", "\\(11x-8\\)", "\\(11x-4\\)", "\\(6x+1\\)"], answer: 1, explanation: "Distribuye: \\(6x-8+5x\\). Al reunir términos semejantes obtienes \\(11x-8\\)." },
  },
  proporcionalidad: {
    overview: "Dos magnitudes son directamente proporcionales cuando su cociente permanece constante; son inversamente proporcionales cuando su producto permanece constante.",
    rule: "Directa: \\(y=kx\\). Inversa: \\(xy=k\\). Identifica la magnitud que permanece fija antes de aplicar una proporción.",
    example: "Si 3 cuadernos cuestan $4.500, cada uno cuesta $1.500 y 5 cuestan $7.500. Si 4 máquinas tardan 6 horas en una tarea, 8 iguales tardan 3 horas.",
    mistake: "Que dos cantidades crezcan juntas no demuestra proporcionalidad directa; comprueba el cociente.",
    practice: { prompt: "Cinco trabajadores iguales terminan una tarea en 12 días. Al mismo ritmo, ¿cuánto demoran 8 trabajadores?", options: ["19,2 días", "7,5 días", "9 días", "8 días"], answer: 1, explanation: "Se conservan \\(5\\cdot12=60\\) jornadas de trabajo. Al dividir 60 entre 8 se obtienen 7,5 días." },
  },
  "ecuaciones-inecuaciones-primer-grado": {
    overview: "Una ecuación busca valores que hacen verdadera una igualdad; una inecuación describe un conjunto de valores que cumplen una desigualdad.",
    rule: "Aplica la misma operación a ambos lados. Al multiplicar o dividir una desigualdad por un número negativo, invierte el signo.",
    example: "\\(3x+5=17\\) implica \\(3x=12\\), luego \\(x=4\\). En \\(-2x<6\\), dividir por −2 da \\(x>-3\\).",
    mistake: "Si divides una desigualdad por un negativo sin cambiar su sentido, obtienes el conjunto incorrecto.",
    practice: { prompt: "¿Qué valores satisfacen \\(4x-7\\le9\\)?", options: ["\\(x\\ge4\\)", "\\(x\\le4\\)", "\\(x\\le\\frac12\\)", "\\(x\\ge\\frac12\\)"], answer: 1, explanation: "Suma 7 en ambos miembros: \\(4x\\le16\\). Divide por 4, que es positivo: \\(x\\le4\\)." },
  },
  "sistemas-ecuaciones-lineales-2x2": {
    overview: "Un sistema de dos ecuaciones lineales permite encontrar dos cantidades desconocidas que satisfacen ambas condiciones. Puedes resolverlo por sustitución o eliminación.",
    rule: "Suma o resta ecuaciones para eliminar una incógnita; sustituye el resultado en una de las ecuaciones y verifica ambas.",
    example: "Si \\(x+y=10\\) y \\(x-y=2\\), al sumar obtienes \\(2x=12\\), por tanto \\(x=6\\) e \\(y=4\\).",
    mistake: "Resolver solo una igualdad no basta; comprueba el par en las dos.",
    practice: { prompt: "En una caja hay 12 monedas de $100 y $500 que suman $3.200. ¿Cuántas monedas de $500 hay?", options: ["4", "5", "6", "7"], answer: 1, explanation: "Sea x el número de monedas de $500; \\(500x+100(12-x)=3200\\). Entonces \\(400x=2000\\) y \\(x=5\\)." },
  },
  "funcion-lineal-afin": {
    overview: "Una función afín describe una tasa de cambio constante y un valor inicial. Si el valor inicial es cero, corresponde a una función lineal.",
    rule: "\\(f(x)=mx+b\\); \\(m=\\frac{y_2-y_1}{x_2-x_1}\\), con x₂ distinto de x₁. \\(b=f(0)\\).",
    example: "Un viaje cuesta $900 más $350 por kilómetro. Su precio es \\(f(x)=350x+900\\); a 4 km cuesta $2.300.",
    mistake: "No confundas la pendiente con la ordenada al origen; una tarifa inicial distinta de cero no es proporcionalidad directa.",
    practice: { prompt: "Una recta pasa por (1, 5) y (3, 11). ¿Cuál es su pendiente?", options: ["2", "3", "6", "8"], answer: 1, explanation: "La pendiente es \\(\\frac{11-5}{3-1}=\\frac62=3\\)." },
  },
  "funcion-cuadratica": {
    overview: "Una función cuadrática representa una parábola. Reconoce sus raíces, su vértice y su orientación para interpretar máximos, mínimos y problemas de área.",
    rule: "\\(f(x)=ax^2+bx+c\\), \\(a\\ne0\\). El eje de simetría es \\(x=-\\frac{b}{2a}\\); si \\(a>0\\) el vértice es un mínimo.",
    example: "\\(f(x)=x^2-6x+8=(x-2)(x-4)\\). Sus raíces son 2 y 4; el vértice está en (3, −1).",
    mistake: "El valor de x en el vértice no es el valor máximo o mínimo; evalúa la función allí para obtener la altura.",
    practice: { prompt: "¿En qué valor de x alcanza su máximo \\(f(x)=-x^2+8x+1\\)?", options: ["−4", "1", "4", "8"], answer: 2, explanation: "Como \\(a=-1\\) la parábola abre hacia abajo. El eje es \\(x=\\frac{-8}{-2}=4\\)." },
  },
  "figuras-geometricas": {
    overview: "Identifica la figura y las medidas necesarias. El perímetro mide el contorno, y el área la superficie. En triángulos rectángulos, Pitágoras relaciona catetos e hipotenusa.",
    rule: "Triángulo: \\(A=\\frac{bh}{2}\\). Círculo: \\(A=\\pi r^2\\), \\(P=2\\pi r\\). Triángulo rectángulo: \\(c^2=a^2+b^2\\).",
    example: "Un triángulo rectángulo con catetos de 6 y 8 cm tiene hipotenusa \\(\\sqrt{36+64}=10\\) cm y área 24 cm².",
    mistake: "No uses el diámetro como radio; divide por dos antes de calcular el área circular.",
    practice: { prompt: "Un trapecio tiene bases de 6 y 10 cm y altura 4 cm. ¿Cuál es su área?", options: ["16 cm²", "32 cm²", "40 cm²", "64 cm²"], answer: 1, explanation: "El área es el promedio de las bases por la altura: \\(\\frac{6+10}2\\cdot4=32\\) cm²." },
  },
  "cuerpos-geometricos": {
    overview: "Distingue área de la superficie, medida en unidades cuadradas, y volumen, medido en unidades cúbicas. Un cilindro tiene dos bases circulares y una superficie lateral.",
    rule: "Cilindro: \\(V=\\pi r^2h\\); área total = \\(2\\pi r^2+2\\pi rh\\). Prisma rectangular: \\(V=\\text{largo}\\cdot\\text{ancho}\\cdot\\text{alto}\\).",
    example: "Un cilindro de radio 3 cm y altura 5 cm tiene volumen \\(45\\pi\\) cm³ y superficie lateral \\(30\\pi\\) cm².",
    mistake: "Un recipiente abierto no tiene la misma superficie que uno cerrado; cuenta solo las caras que existen.",
    practice: { prompt: "¿Cuál es el área lateral de un cilindro de radio 4 cm y altura 6 cm?", options: ["\\(24\\pi\\) cm²", "\\(48\\pi\\) cm²", "\\(96\\pi\\) cm²", "\\(80\\pi\\) cm²"], answer: 1, explanation: "El manto de un cilindro se despliega como un rectángulo de base \\(2\\pi r\\) y altura h: \\(2\\pi\\cdot4\\cdot6=48\\pi\\) cm²." },
  },
  "transformaciones-isometricas": {
    overview: "Las traslaciones, rotaciones y reflexiones conservan las distancias. Para resolver preguntas en el plano cartesiano, sigue el cambio de cada coordenada.",
    rule: "Traslación (a,b): \\((x+a,y+b)\\). Reflexión en el eje x: \\((x,-y)\\). Rotación de 180° alrededor del origen: \\((-x,-y)\\).",
    example: "Al rotar (2, −5) 180° alrededor del origen se obtiene (−2, 5). Al desplazarlo por (3, 1), se obtiene (5, −4).",
    mistake: "No confundas reflexión con rotación: reflejar en el eje x cambia solamente el signo de y.",
    practice: { prompt: "Se gira el punto (−3, 4) 90° en sentido antihorario alrededor del origen. ¿Dónde queda?", options: ["(4, 3)", "(−4, −3)", "(3, −4)", "(−3, −4)"], answer: 1, explanation: "Una rotación antihoraria de 90° transforma (x,y) en \\((-y,x)\\), por lo que queda (−4,−3)." },
  },
  "semejanza-proporcionalidad-figuras": {
    overview: "Las figuras semejantes conservan sus ángulos y las razones entre lados correspondientes. Utiliza factores de escala para planos, mapas y maquetas.",
    rule: "Si las longitudes cambian por un factor \\(k>0\\), los perímetros cambian por k y las áreas por \\(k^2\\).",
    example: "En una escala 1:100, 3 cm en el plano equivalen a 300 cm, es decir, 3 m reales.",
    mistake: "El área no aumenta con el mismo factor que los lados; si duplicas las longitudes, cuadruplicas el área.",
    practice: { prompt: "Dos triángulos semejantes tienen lados correspondientes de 4 y 10 cm. Si el menor tiene área 12 cm², ¿cuánto mide el área del mayor?", options: ["30 cm²", "75 cm²", "48 cm²", "120 cm²"], answer: 1, explanation: "El factor lineal es \\(\\frac{10}{4}=2{,}5\\). El área se multiplica por \\(2{,}5^2=6{,}25\\): \\(12\\cdot6{,}25=75\\) cm²." },
  },
  "representacion-datos-tablas-graficos": {
    overview: "Lee primero los títulos, las unidades, las escalas y los totales de una tabla o gráfico. Diferencia frecuencia absoluta, proporción y promedio.",
    rule: "Frecuencia relativa = frecuencia absoluta/total. Media = suma de valores/número de datos; en una tabla, pondera por frecuencia.",
    example: "Si 12 de 30 estudiantes prefieren fútbol, su frecuencia relativa es \\(\\frac{12}{30}=0{,}4=40\\%\\).",
    mistake: "Una barra más alta no implica mayor porcentaje si estás comparando grupos con totales distintos.",
    practice: { prompt: "Cuatro estudiantes leyeron 1 libro, seis leyeron 2 y dos leyeron 4. ¿Cuál fue la media de libros?", options: ["2", "2,5", "3", "4"], answer: 0, explanation: "Hay 12 estudiantes y \\(4\\cdot1+6\\cdot2+2\\cdot4=24\\) libros. La media es \\(\\frac{24}{12}=2\\)." },
  },
  "medidas-posicion": {
    overview: "Ordena los datos antes de identificar la mediana, los cuartiles o los percentiles. Un diagrama de caja resume valores de posición y dispersión.",
    rule: "\\(Q_2\\) es la mediana; \\(Q_1\\) y \\(Q_3\\) delimitan aproximadamente el 50 % central. Rango intercuartílico = \\(Q_3-Q_1\\).",
    example: "En los datos ordenados 2, 5, 7, 8 y 11, la mediana es 7. Si \\(Q_1=4\\) y \\(Q_3=10\\), el rango intercuartílico es 6.",
    mistake: "El percentil 80 no significa un puntaje de 80: describe una posición en una distribución de datos. Sigue la convención de cálculo indicada en el problema.",
    practice: { prompt: "En un diagrama de caja, \\(Q_1=15\\), mediana = 21 y \\(Q_3=29\\). ¿Cuál es el rango intercuartílico?", options: ["6", "14", "8", "44"], answer: 1, explanation: "Rango intercuartílico = \\(Q_3-Q_1=29-15=14\\)." },
  },
  "reglas-probabilidades": {
    overview: "Calcula la posibilidad de eventos y distingue entre unión, intersección e independencia. Si las opciones son equiprobables, cuenta casos favorables y posibles.",
    rule: "\\(P(A\\cup B)=P(A)+P(B)-P(A\\cap B)\\). Si los eventos son independientes, \\(P(A\\cap B)=P(A)P(B)\\).",
    example: "Al lanzar una moneda equilibrada dos veces, la probabilidad de dos caras es \\(\\frac12\\cdot\\frac12=\\frac14\\).",
    mistake: "Sin reposición, las probabilidades pueden cambiar entre extracciones. No multipliques probabilidades como si siempre fueran independientes.",
    practice: { prompt: "Hay 3 fichas rojas y 2 azules. Se sacan dos sin reposición. ¿Cuál es la probabilidad de que ambas sean rojas?", options: ["\\(\\frac{9}{25}\\)", "\\(\\frac{3}{10}\\)", "\\(\\frac{2}{5}\\)", "\\(\\frac{1}{5}\\)"], answer: 1, explanation: "P(primera roja) = \\(\\frac{3}{5}\\); quedan 2 rojas entre 4. Multiplica \\(\\frac35\\cdot\\frac24=\\frac3{10}\\)." },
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
  { prompt: "Si \\(f(x)=4x-3\\), ¿cuánto vale \\(f(-2)\\)?", options: ["−11", "−5", "5", "11"], answer: 0, explanation: "\\(4(-2)-3=-8-3=-11\\)." },
  { prompt: "¿Cuál es la solución de \\(5(x-2)=20\\)?", options: ["2", "4", "6", "10"], answer: 2, explanation: "Divide por 5: \\(x-2=4\\). Suma 2: \\(x=6\\)." },
  { prompt: "Una habitación rectangular mide 3,5 m de ancho y 4 m de largo. ¿Cuál es su área?", options: ["7,5 m²", "14 m²", "15 m²", "28 m²"], answer: 1, explanation: "Área = largo × ancho = 4 × 3,5 = 14 m²." },
  { prompt: "Un cubo de arista 5 cm tiene un volumen de:", options: ["25 cm³", "75 cm³", "100 cm³", "125 cm³"], answer: 3, explanation: "El volumen es \\(5^3=125\\) cm³." },
  { prompt: "Una muestra de tiempos en minutos es 4, 7, 8, 10, 16. ¿Cuál es su mediana?", options: ["7", "8", "9", "10"], answer: 1, explanation: "La mediana es el tercer dato de los cinco ordenados: 8." },
  { prompt: "Una bolsa tiene 6 fichas verdes, 3 blancas y 1 negra. Se extrae una al azar. ¿Qué probabilidad hay de obtener blanca o negra?", options: ["\\(\\frac{1}{10}\\)", "\\(\\frac{3}{10}\\)", "\\(\\frac{2}{5}\\)", "\\(\\frac{3}{5}\\)"], answer: 2, explanation: "Son eventos excluyentes: hay 3 + 1 = 4 casos favorables entre 10, por tanto \\(\\frac4{10}=\\frac25\\)." },
];

// A second mixed practice with two questions per axis.
export const MINI_EXAM_2: PracticeQuestion[] = [
  { prompt: "Un estanque está lleno hasta \\(\\frac56\\) de su capacidad. Se consume \\(\\frac14\\) de la capacidad total. ¿Qué fracción queda?", options: ["\\(\\frac7{12}\\)", "\\(\\frac23\\)", "\\(\\frac5{24}\\)", "\\(\\frac34\\)"], answer: 0, explanation: "Usa denominador 12: \\(\\frac{10}{12}-\\frac3{12}=\\frac7{12}\\)." },
  { prompt: "Una bicicleta de $80.000 aumenta de precio un 10 % y después recibe un descuento del 10 %. ¿Cuál es su precio final?", options: ["$80.000", "$79.200", "$88.000", "$72.000"], answer: 1, explanation: "Tras el aumento cuesta $88.000. Aplica el descuento al nuevo precio: $88.000 × 0,9 = $79.200." },
  { prompt: "Si \\(f(x)=x^2-4x+3\\), ¿cuál es la coordenada x de su vértice?", options: ["−2", "1", "2", "4"], answer: 2, explanation: "El eje de simetría está en \\(x=-\\frac{b}{2a}=\\frac42=2\\)." },
  { prompt: "Dos entradas de adulto y una infantil cuestan $11.000. Una entrada de adulto y dos infantiles cuestan $10.000. ¿Cuánto cuesta la entrada de adulto?", options: ["$3.000", "$3.500", "$5.000", "$4.000"], answer: 3, explanation: "Si a es adulto e i es infantil, \\(2a+i=11000\\) y \\(a+2i=10000\\). Al restar la segunda de dos veces la primera, \\(3a=12000\\); entonces \\(a=4000\\)." },
  { prompt: "Una maqueta tiene escala 1:50. Una pared de 4 m de largo se representa por un segmento de ¿cuántos centímetros?", options: ["2 cm", "8 cm", "20 cm", "80 cm"], answer: 1, explanation: "Convierte a centímetros: 4 m = 400 cm. Divide por 50: \\(\\frac{400}{50}=8\\) cm." },
  { prompt: "Un cilindro tiene diámetro 10 cm y altura 6 cm. ¿Cuál es su volumen?", options: ["\\(60\\pi\\) cm³", "\\(100\\pi\\) cm³", "\\(150\\pi\\) cm³", "\\(600\\pi\\) cm³"], answer: 2, explanation: "El radio es 5 cm. Sustituye en \\(V=\\pi r^2h\\): \\(V=\\pi\\cdot5^2\\cdot6=150\\pi\\) cm³." },
  { prompt: "Los datos ordenados son 3, 4, 8, 12, 13, 20. ¿Cuál es su mediana?", options: ["10", "8", "12", "9"], answer: 0, explanation: "Promedia los valores centrales: \\(\\frac{8+12}{2}=10\\)." },
  { prompt: "Una ruleta tiene ocho sectores del mismo tamaño, tres naranjos y cinco azules. Se gira dos veces de forma independiente. ¿Qué probabilidad hay de obtener dos sectores naranjos?", options: ["\\(\\frac38\\)", "\\(\\frac68\\)", "\\(\\frac{15}{64}\\)", "\\(\\frac9{64}\\)"], answer: 3, explanation: "Multiplica las probabilidades independientes: \\(\\frac38\\cdot\\frac38=\\frac9{64}\\)." },
];

export const EXTRA_PRACTICE: Record<M1AxisId, PracticeQuestion[]> = {
  numeros: [
    { prompt: "La temperatura era −5 °C al amanecer, subió 12 °C y luego bajó 4 °C. ¿Cuál es la temperatura final?", options: ["−21 °C", "3 °C", "7 °C", "11 °C"], answer: 1, explanation: "Representa cada cambio con un signo: \\(-5+12-4=3\\) °C." },
    { prompt: "Un computador vale $360.000 después de un descuento del 20 %. ¿Cuál era su precio antes del descuento?", options: ["$288.000", "$432.000", "$450.000", "$480.000"], answer: 2, explanation: "El valor final es el 80 % del inicial; divide $360.000 por 0,8 para obtener $450.000." },
    { prompt: "Simplifica \\(\\sqrt{98}-\\sqrt{8}\\).", options: ["\\(5\\sqrt2\\)", "\\(7\\sqrt2\\)", "\\(\\sqrt{90}\\)", "\\(9\\sqrt2\\)"], answer: 0, explanation: "\\(\\sqrt{98}=7\\sqrt2\\) y \\(\\sqrt8=2\\sqrt2\\); resta los coeficientes para obtener \\(5\\sqrt2\\)." },
  ],
  algebra: [
    { prompt: "Una aplicación de transporte cobra $700 de tarifa fija y $450 por kilómetro. ¿Qué función representa el costo c de un viaje de x kilómetros?", options: ["\\(c(x)=700x+450\\)", "\\(c(x)=1150x\\)", "\\(c(x)=450x\\)", "\\(c(x)=450x+700\\)"], answer: 3, explanation: "Cada kilómetro suma $450, mientras que la tarifa fija se paga una sola vez. Por eso \\(c(x)=450x+700\\)." },
    { prompt: "¿Qué valores de x cumplen \\(-3x+2\\le11\\)?", options: ["\\(x\\le-3\\)", "\\(x\\ge-3\\)", "\\(x\\ge3\\)", "\\(x\\le3\\)"], answer: 1, explanation: "Resta 2: \\(-3x\\le9\\). Al dividir por −3 invierte el signo: \\(x\\ge-3\\)." },
    { prompt: "¿Cuáles son las raíces de \\(x^2-7x+12=0\\)?", options: ["−3 y −4", "2 y 6", "3 y 4", "1 y 12"], answer: 2, explanation: "Factoriza como \\((x-3)(x-4)=0\\). Cada factor se anula en su respectiva raíz: 3 y 4." },
  ],
  geometria: [
    { prompt: "Un terreno rectangular mide 9 m de ancho y 12 m de largo. ¿Cuánto mide su diagonal?", options: ["21 m", "15 m", "18 m", "108 m"], answer: 1, explanation: "Por Pitágoras, \\(d=\\sqrt{9^2+12^2}=\\sqrt{225}=15\\) m." },
    { prompt: "Un envase rectangular de 20 cm × 10 cm × 15 cm está completamente lleno. ¿Cuántos litros contiene, si 1 L = 1.000 cm³?", options: ["0,3 L", "30 L", "300 L", "3 L"], answer: 3, explanation: "Multiplica las tres dimensiones: 3.000 cm³. Divide por 1.000 para convertir a litros." },
    { prompt: "¿En qué punto queda (−2, 6) al reflejarlo respecto del eje y?", options: ["(2, 6)", "(−2, −6)", "(6, −2)", "(2, −6)"], answer: 0, explanation: "La reflexión respecto del eje y transforma \\((x,y)\\) en \\((-x,y)\\); solamente cambia la coordenada x." },
  ],
  datos: [
    { prompt: "En un curso, 5 estudiantes obtuvieron nota 4, 10 obtuvieron nota 5 y 5 obtuvieron nota 6. ¿Cuál es su promedio?", options: ["4,5", "5", "5,5", "6"], answer: 1, explanation: "Pondera cada valor por su frecuencia: \\(\\frac{5\\cdot4+10\\cdot5+5\\cdot6}{20}=5\\)." },
    { prompt: "En una distribución de sueldos, el tercer cuartil es $900.000. ¿Qué interpretación es correcta?", options: ["Todos ganan $900.000", "El promedio es $900.000", "Aproximadamente el 75 % gana hasta $900.000", "El 25 % gana exactamente $900.000"], answer: 2, explanation: "El tercer cuartil identifica el límite aproximado del 75 % inferior de los datos, no la media." },
    { prompt: "De 40 estudiantes, 18 juegan fútbol, 14 básquetbol y 6 practican ambos. ¿Cuántos juegan al menos uno de los dos deportes?", options: ["26", "32", "20", "38"], answer: 0, explanation: "Suma los grupos y resta una vez los que pertenecen a ambos: \\(18+14-6=26\\)." },
  ],
};

// Additional quick-reference formulas, not a list of all possible PAES topics.
export const FORMULA_EXTRAS: Partial<Record<M1UnitId, string>> = {
  porcentaje: "Cambio porcentual: \\(\\frac{\\text{final}-\\text{inicial}}{\\text{inicial}}\\cdot100\\%\\), para una cantidad inicial distinta de cero.",
  "potencias-raices-enesimas": "Para a positiva: \\(a^{1/n}=\\sqrt[n]{a}\\), con n entero positivo.",
  "funcion-cuadratica": "Raíces reales: \\(x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}\\). Existen si \\(b^2-4ac\\ge0\\).",
  "figuras-geometricas": "Trapecio de bases B y b: \\(A=\\frac{(B+b)h}{2}\\). Rectángulo: \\(A=bh\\), \\(P=2(b+h)\\).",
  "cuerpos-geometricos": "Área de un cubo: \\(A=6a^2\\); volumen: \\(V=a^3\\). Volumen del prisma recto: \\(V=A_{\\text{base}}h\\).",
  "transformaciones-isometricas": "Giro antihorario de 90° alrededor del origen: \\((x,y)\\mapsto(-y,x)\\). Reflexión respecto del eje y: \\((x,y)\\mapsto(-x,y)\\).",
  "representacion-datos-tablas-graficos": "Media ponderada por frecuencias: \\(\\bar x=\\frac{\\sum x_if_i}{\\sum f_i}\\), donde \\(f_i\\) es la frecuencia de cada valor \\(x_i\\).",
  "reglas-probabilidades": "Eventos equiprobables: \\(P(A)=\\frac{\\text{casos favorables}}{\\text{casos posibles}}\\). Complemento: \\(P(A^c)=1-P(A)\\).",
};

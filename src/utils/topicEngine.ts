import { cleanScienceFormula } from './visualScienceHelper';
import { shuffleArray } from './quizEngine';
import { REVD } from './scheduleData';
import { getTemarioStepByNumber } from './temarioSchedule';
import { HUMANITIES_GUIDES } from './topicBanksHumanities';
import { STEM_GUIDES } from './topicBanksStem';
import type { RawQuestionTuple, RawStepGuide } from './topicBanksStem';
import type {
  TemarioFlatStep,
  TopicLesson,
  TopicQuestion,
  TopicSavedError,
  TopicStepProgress,
  TopicStudyState,
} from './types';

export const ALL_TOPIC_GUIDES: Record<number, RawStepGuide> = {
  ...STEM_GUIDES,
  ...HUMANITIES_GUIDES,
};

const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function makeNumQ(
  q: string,
  ans: number,
  hint: string,
  allowNegative = false,
  stepOffsets: number[] = [-10, -4, -2, -1, 1, 2, 4, 10],
): TopicQuestion {
  const opts = new Set<string>([String(ans)]);
  let guard = 0;
  while (opts.size < 4 && guard++ < 120) {
    const off = stepOffsets[rnd(0, stepOffsets.length - 1)] + (guard > 30 ? rnd(-8, 8) : 0);
    const cand = ans + off;
    if (cand !== ans && (allowNegative || cand >= 0)) {
      opts.add(String(cand));
    }
  }
  let fallback = ans + 1;
  while (opts.size < 4) {
    opts.add(String(fallback++));
  }
  return {
    q,
    opts: shuffleArray([...opts]),
    ans: String(ans),
    hint,
    inputType: 'number',
  };
}

function tupleToQuestion(tuple: RawQuestionTuple): TopicQuestion {
  const set = new Set<string>([tuple.a]);
  for (const w of tuple.w) {
    if (w && w !== tuple.a) set.add(w);
  }
  let extra = 1;
  while (set.size < 4) {
    set.add(`Opción ${extra++}`);
  }
  return {
    q: tuple.q,
    opts: shuffleArray([...set].slice(0, 4)),
    ans: tuple.a,
    hint: tuple.h,
    inputType: tuple.t ?? 'choice',
  };
}

function humanizeMathText(text: string): string {
  return text
    .replace(/\(d5\)²\s*=\s*\[d\s*×\s*\(d\s*\+\s*1\)\]\s*\|\s*25/gi, '25² = (2 × 3) | 25 = 625 · 35² = (3 × 4) | 25 = 1225 · 75² = (7 × 8) | 25 = 5625')
    .replace(/\b2\s*[×x]\s*n\s*=\s*n\s*\+\s*n\b/gi, '2 × 7 = 7 + 7 = 14 (sumar dos veces el mismo número)')
    .replace(/\b5\s*[×x]\s*n\b/gi, '5 × 8 = mitad de 80 = 40')
    .replace(/\b10\s*[×x]\s*n\b/gi, '10 × 4 = 40 (solo pega un 0 al final)')
    .replace(/\ba\s*\+\s*b\s*=\s*b\s*\+\s*a\b/gi, '3 + 5 = 5 + 3 = 8 (el orden no cambia el resultado)')
    .replace(/\ba\s*×\s*b\s*=\s*b\s*×\s*a\b/gi, '4 × 7 = 7 × 4 = 28 (el orden no cambia el resultado)');
}

export function getTopicLesson(step: number): TopicLesson & { whatChanges: string; otherWay: string } {
  const meta = getTemarioStepByNumber(step);
  const guide = ALL_TOPIC_GUIDES[step];

  const customEasy: Record<number, { summary: string; keyRule: string; whatChanges: string; otherWay: string; examples: string[] }> = {
    1: {
      summary: 'Multiplicar por 2 (los dobles) es simplemente juntar dos grupos iguales o sumar un número dos veces (como tener dos monedas del mismo valor).',
      keyRule: 'El resultado siempre es el doble exacto y SIEMPRE termina en un número par (0, 2, 4, 6 u 8). Nunca termina en impar.',
      whatChanges: 'Solo cambia el número que vas a duplicar (puede ser un precio, días o cantidades), pero siempre lo sumas 2 veces.',
      otherWay: 'Piénsalo al revés: la mitad de cualquier resultado te devuelve al número original. Esto te servirá muchísimo para dividir entre 2 y simplificar fracciones.',
      examples: [
        'Compras 2 panes de 3 soles → 3 + 3 = 6 soles.',
        '2 semanas de 7 días cada una → 7 + 7 = 14 días.',
        '2 billetes de 15 soles → 15 + 15 = 30 soles.',
      ],
    },
    2: {
      summary: 'La Tabla del 10 es juntar billetes de 10 soles. Es el cálculo más rápido porque nuestro sistema numérico funciona de 10 en 10.',
      keyRule: 'El número original NO cambia sus cifras: simplemente se corre un lugar a la izquierda y se agrega un cero (0) al final.',
      whatChanges: 'Cambia el número de inicio (puede tener 1, 2 o más cifras), pero la acción siempre es agregar un cero al final.',
      otherWay: 'Este mismo truco es la base de los porcentajes: el 10% de cualquier precio es quitarle un cero (o mover el punto decimal un lugar).',
      examples: [
        '4 billetes de 10 soles → escribes el 4 y le pones un cero → 40 soles.',
        '15 cajas de 10 lápices → escribes 15 y le pones un cero → 150 lápices.',
      ],
    },
    3: {
      summary: 'La Tabla del 5 es contar de 5 en 5 (como contar monedas de 5 soles o los dedos de varias manos).',
      keyRule: 'Todos los resultados de la tabla del 5 terminan ÚNICAMENTE en 0 o en 5. Jamás en otro número.',
      whatChanges: 'Cambia la cantidad de grupos de 5 que juntas; si la cantidad es par termina en 0, y si es impar termina en 5.',
      otherWay: 'Truco mental: multiplicar por 5 es lo mismo que multiplicar por 10 y sacar la mitad. Por ejemplo: 5 × 8 → la mitad de 80 es 40.',
      examples: [
        '3 monedas de 5 soles → 5 + 5 + 5 = 15 soles.',
        '6 manos con 5 dedos → mitad de 6 es 3, le agregas un cero → 30 dedos.',
        '9 paquetes de 5 galletas → 45 galletas.',
      ],
    },
    4: {
      summary: 'La Tabla del 4 es simplemente calcular el doble del doble (duplicar dos veces seguidas).',
      keyRule: 'Todos los resultados de la tabla del 4 son números pares. Si sacas la mitad dos veces seguidas, vuelves al número inicial.',
      whatChanges: 'Cambia el número inicial, pero el truco mental siempre es: primero saca su doble y luego vuelve a sacar el doble.',
      otherWay: 'Este truco sirve para calcular el 25% o dividir entre 4: solo saca la mitad dos veces (ejemplo: 40 → 20 → 10).',
      examples: [
        '4 × 6 → el doble de 6 es 12, y el doble de 12 es 24.',
        '4 semanas de 7 días → doble de 7 es 14, doble de 14 es 28 días.',
      ],
    },
    5: {
      summary: 'La Tabla del 3 es sumar un número tres veces seguidas (o calcular su doble y sumarle una vez más el mismo número).',
      keyRule: 'Si sumas las cifras de cualquier resultado de la tabla del 3, siempre te da 3, 6 o 9 (nunca falla).',
      whatChanges: 'Cambia el número que triplicas, pero siempre puedes pensarlo como "el doble + uno más".',
      otherWay: 'Esta regla te da gratis el criterio de divisibilidad entre 3: para saber si un número gigante se divide exacto entre 3, suma sus cifras.',
      examples: [
        '3 × 7 → el doble de 7 (14) + 7 = 21. (Comprobación: 2 + 1 = 3).',
        '3 × 8 → el doble de 8 (16) + 8 = 24. (Comprobación: 2 + 4 = 6).',
      ],
    },
    6: {
      summary: 'La Tabla del 9 tiene un truco visual genial: multiplicar por 9 es multiplicar por 10 y restar una vez el número.',
      keyRule: 'En todos los resultados del 9 × 1 al 9 × 10, las dos cifras del resultado SIEMPRE suman 9 (por ejemplo: 18 → 1+8=9, 27 → 2+7=9).',
      whatChanges: 'La primera cifra siempre es uno menos que el número por el que multiplicas, y la segunda cifra es lo que falta para llegar a 9.',
      otherWay: 'También sirve para restar 9 rápido en compras: resta 10 y devuelve 1 sol (ejemplo: 35 − 9 → 35 − 10 + 1 = 26).',
      examples: [
        '9 × 4 → 40 − 4 = 36 (y fíjate: 3 + 6 = 9).',
        '9 × 7 → 70 − 7 = 63 (y fíjate: 6 + 3 = 9).',
      ],
    },
    10: {
      summary: 'La Tabla del 11 tiene un truco instantáneo: del 11 × 1 al 11 × 9 solo repites la cifra dos veces (11 × 7 = 77).',
      keyRule: 'Para multiplicar 11 por un número de 2 cifras (como 11 × 12), separa las dos cifras y pon su suma en el medio: 1 (1+2) 2 → 132.',
      whatChanges: 'Si la suma del medio pasa de 9 (ejemplo: 11 × 19 → 1 + 9 = 10), pones el 0 al medio y sumas 1 a la izquierda → 209.',
      otherWay: 'También sirve como criterio de divisibilidad entre 11: alterna signos (+ − +) entre sus cifras; si da 0 o múltiplo de 11, es divisible.',
      examples: [
        '11 × 8 → repites el 8 dos veces = 88.',
        '11 × 12 → 1 (1+2) 2 = 132.',
      ],
    },
    11: {
      summary: 'La Tabla del 12 es la base de las docenas, meses del año y relojes. Se calcula partiendo el 12 en 10 + 2.',
      keyRule: 'Multiplica el número por 10 y súmale su doble: 12 × n = (10 × n) + (2 × n).',
      whatChanges: 'Cambia el número que multiplicas, pero la descomposición (×10 + doble) funciona siempre sin fallar.',
      otherWay: 'Memorizar la tabla del 12 te permite convertir al instante años a meses, docenas a unidades y horas a bloques de 12.',
      examples: [
        '12 × 6 → (10 × 6) + (2 × 6) = 60 + 12 = 72.',
        '12 × 8 → (10 × 8) + (2 × 8) = 80 + 16 = 96.',
      ],
    },
  };

  if (customEasy[step]) {
    return { step, ...customEasy[step] };
  }

  const stageName = meta?.stageName ?? '';
  let whatChanges = 'Cambian los números o datos específicos de cada ejercicio, pero los pasos de solución siguen el mismo orden.';
  let otherWay = 'Aprender este paso te permite descomponer problemas largos en piezas pequeñas mucho más fáciles de resolver.';

  if (stageName.includes('Cálculo') || stageName.includes('Aritmética')) {
    whatChanges = 'Cambian las cantidades del problema (precios, medidas o grupos), pero las operaciones básicas mantienen sus propiedades.';
    otherWay = 'Todo cálculo grande se puede partir en sumas o multiplicaciones de 10, 5 y 2 en tu cabeza sin usar calculadora.';
  } else if (stageName.includes('Álgebra')) {
    whatChanges = 'Cambia el valor escondido (que solemos llamar "x" o incógnita) según las pistas de cada ecuación.';
    otherWay = 'Piensa en una ecuación como una balanza en equilibrio: lo que hagas a un lado (sumar, restar o dividir), hazlo igual al otro lado.';
  } else if (stageName.includes('Geometría') || stageName.includes('Trigonometría')) {
    whatChanges = 'Cambian el tamaño de los lados o la abertura de los ángulos, pero la forma de la figura conserva sus reglas.';
    otherWay = 'Dibuja siempre la figura y busca triángulos rectángulos ocultos: casi todos los problemas visuales se resuelven partiéndolos en triángulos.';
  } else if (stageName.includes('Física') || stageName.includes('Química')) {
    whatChanges = 'Cambian las condiciones del experimento (velocidad, tiempo, masa o temperatura), pero las leyes naturales se mantienen.';
    otherWay = 'Fíjate siempre en las unidades (metros, segundos, gramos): ellas mismas te dicen qué fórmula usar sin tener que memorizarla.';
  } else if (stageName.includes('Verbal') || stageName.includes('Lenguaje') || stageName.includes('Historia')) {
    whatChanges = 'Cambia el texto, la época o la oración analizada, pero la estructura de cómo se construyen las ideas es la misma.';
    otherWay = 'Pregúntate siempre "¿de quién se habla?" y "¿qué se dice de eso?": con esas dos preguntas encuentras la idea principal en segundos.';
  }

  if (!guide) {
    return {
      step,
      summary: meta
        ? `Este tema trata sobre "${meta.title}" (${meta.stageName}). Primero entiende qué significa con palabras simples antes de hacer cuentas.`
        : `Comprende la idea principal del tema #${step} con ejemplos cotidianos.`,
      keyRule: 'La lógica detrás del tema siempre se cumple: si entiendes el "por qué", nunca tendrás que memorizar fórmulas.',
      whatChanges,
      otherWay,
      examples: [
        'Identifica primero qué datos te da el problema y qué te pide encontrar.',
        'Resuelve un ejemplo pequeño con números fáciles antes de pasar al ejercicio completo.',
      ],
    };
  }

  return {
    step,
    summary: cleanScienceFormula(humanizeMathText(guide.s)),
    keyRule: cleanScienceFormula(humanizeMathText(guide.r)),
    whatChanges,
    otherWay,
    examples: guide.e.map((x) => cleanScienceFormula(humanizeMathText(x))),
  };
}

function generateProceduralQuestion(step: number): TopicQuestion | null {
  const titleNow = getTemarioStepByNumber(step)?.title ?? '';
  const mTabla = titleNow.match(/Tabla del (\d+)/i);
  if (mTabla) {
    const k = Number(mTabla[1]);
    const n = rnd(1, 12);
    const prod = k * n;
    const modo = rnd(0, 2);
    if (modo === 0) {
      return makeNumQ(`${k} × ${n} = ?`, prod, `Al derecho: ${k} veces ${n} = ${prod}.`);
    }
    if (modo === 1) {
      return makeNumQ(`${k} × ? = ${prod}`, n, `Al revés: ¿qué número por ${k} da ${prod}? Es ${n}.`);
    }
    return makeNumQ(`${prod} ÷ ${k} = ?`, n, `Tabla del ${k} al revés: ${k} × ${n} = ${prod}.`);
  }
  if (/Cuadrados del 1 al 20/i.test(titleNow)) {
    const n = rnd(2, 20);
    return makeNumQ(`${n}² = ?`, n * n, `Multiplica ${n} × ${n}.`, false, [-12, -5, -2, 2, 5, 10, 12]);
  }
  if (/división como la tabla al revés/i.test(titleNow)) {
    const a = rnd(2, 12);
    const b = rnd(2, 12);
    return makeNumQ(`${a * b} ÷ ${a} = ?`, b, `Tabla al revés: ${a} × ${b} = ${a * b}.`);
  }
  if (step === 14) {
    const d = [2, 5, 10][rnd(0, 2)];
    const q = rnd(4, 25);
    return makeNumQ(
      `${d * q} ÷ ${d} = ?`,
      q,
      d === 5 ? `Doble de ${d * q} entre 10.` : `Divide entre ${d}.`,
    );
  }
  if (step === 15) {
    const d = rnd(2, 6);
    const q = rnd(11, Math.floor(98 / d));
    return makeNumQ(`${d * q} ÷ ${d} = ?`, q, `Separa decenas y unidades divisibles entre ${d}.`);
  }
  if (step === 16) {
    const d = rnd(2, 5);
    const q = rnd(102, 240);
    return makeNumQ(`${d * q} ÷ ${d} = ?`, q, `Divide centenas primero y luego el resto.`, false, [-20, -10, -2, 2, 10, 20]);
  }
  if (step === 17) {
    const d = rnd(3, 8);
    const q = rnd(3, 9);
    const r = rnd(1, d - 1);
    return makeNumQ(
      `¿Cuál es el residuo de ${d * q + r} ÷ ${d}?`,
      r,
      `${d} × ${q} = ${d * q}; sobra ${r}.`,
      false,
      [-2, -1, 1, 2, 3],
    );
  }
  if (step === 19) {
    const base = [9, 8, 19, 28, 39, 97, 98][rnd(0, 6)];
    const add = rnd(5, 29);
    return makeNumQ(`${base} + ${add} = ?`, base + add, `Completa ${base} a la decena/centena exacta.`);
  }
  if (step === 20) {
    const a = rnd(14, 89);
    const b = rnd(12, 79);
    return makeNumQ(`${a} + ${b} = ?`, a + b, `Suma decenas primero (${Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10}) y luego unidades.`);
  }
  if (step === 21) {
    const a = rnd(120, 650);
    const b = rnd(115, 340);
    return makeNumQ(`${a} + ${b} = ?`, a + b, `Suma centenas, luego decenas, luego unidades.`, false, [-20, -10, -1, 1, 10, 20]);
  }
  if (step === 22) {
    const a = rnd(12, 48) * 100 + rnd(1, 9) * 10;
    const b = rnd(11, 39) * 100 + rnd(1, 9) * 10;
    return makeNumQ(`${a} + ${b} = ?`, a + b, `Agrupa los cientos primero.`, false, [-200, -100, -20, 20, 100, 200]);
  }
  if (step === 23) {
    const a = rnd(2, 8);
    const b = 10 - a;
    const c = rnd(1, 9);
    const d = 10 - c;
    const e = rnd(4, 15);
    return makeNumQ(`${a} + ${c} + ${b} + ${e} + ${d} = ?`, 20 + e, `Empareja (${a}+${b})=10 y (${c}+${d})=10.`);
  }
  if (step === 24 || step === 25) {
    const b = rnd(15, 49);
    const a = b + rnd(14, 48);
    return makeNumQ(`${a} − ${b} = ?`, a - b, `Cuenta desde ${b} hasta ${a}.`);
  }
  if (step === 26) {
    const b = rnd(120, 380);
    const a = b + rnd(115, 450);
    return makeNumQ(`${a} − ${b} = ?`, a - b, `Resta centenas y luego decenas/unidades.`, false, [-20, -10, -2, 2, 10, 20]);
  }
  if (step === 27) {
    const n = rnd(145, 680);
    const comp = [9, 99][rnd(0, 1)];
    return makeNumQ(`${n} − ${comp} = ?`, n - comp, `Resta ${comp + 1} y suma 1.`);
  }
  if (step === 28) {
    const n = rnd(12, 95);
    const p = [10, 100, 1000][rnd(0, 2)];
    return makeNumQ(`${n} × ${p} = ?`, n * p, `Añade los ceros de ${p}.`, false, [-p, -10, 10, p, p * 2]);
  }
  if (step === 29) {
    const a = rnd(3, 9) * 2;
    const b = [15, 25, 35, 45][rnd(0, 3)];
    return makeNumQ(`${a} × ${b} = ?`, a * b, `Mitad de ${a} (${a / 2}) × doble de ${b} (${b * 2}).`, false, [-20, -10, 10, 20, 30]);
  }
  if (step === 30) {
    const n = rnd(12, 48) * 2;
    return makeNumQ(`${n} × 5 = ?`, n * 5, `Mitad de ${n} (${n / 2}) por 10.`, false, [-20, -10, -5, 5, 10, 20]);
  }
  if (step === 31) {
    const a = rnd(1, 7);
    const b = rnd(1, 9 - a);
    const n = a * 10 + b;
    return makeNumQ(`${n} × 11 = ?`, n * 11, `Coloca ${a}+${b}=${a + b} en el centro: ${a}${a + b}${b}.`, false, [-11, -10, -1, 1, 10, 11]);
  }
  if (step === 32 || step === 33) {
    const a = rnd(21, 79);
    const b = rnd(3, 8);
    return makeNumQ(`${a} × ${b} = ?`, a * b, `${Math.floor(a / 10) * 10}×${b} + ${a % 10}×${b}.`, false, [-20, -10, -4, 4, 10, 20]);
  }
  if (step === 34) {
    const a = rnd(12, 34);
    const b = [11, 12, 14, 15, 19, 21][rnd(0, 5)];
    return makeNumQ(`${a} × ${b} = ?`, a * b, `Descompón ${b} en decenas y unidades.`, false, [-20, -10, -4, 4, 10, 20]);
  }
  if (step === 35) {
    const d = rnd(1, 9);
    const n = d * 10 + 5;
    return makeNumQ(`${n}² = ?`, n * n, `${d} × (${d} + 1) = ${d * (d + 1)}, seguido de 25.`, false, [-200, -100, -25, 25, 100, 200]);
  }
  if (step === 44) {
    const pct = [10, 25, 50][rnd(0, 2)];
    const mult = rnd(2, 12);
    const total = mult * (pct === 25 ? 4 : pct === 10 ? 10 : 2) * 2;
    return makeNumQ(`¿Cuánto es el ${pct}% de ${total}?`, (pct * total) / 100, `Usa fracción equivalente (${pct}% = ${pct}/100).`);
  }
  if (step === 45) {
    const pct = [15, 20, 30, 40][rnd(0, 3)];
    const total = rnd(2, 9) * 50;
    return makeNumQ(`¿Cuánto es el ${pct}% de ${total}?`, (pct * total) / 100, `Halla el 10% (${total / 10}) y multiplica.`);
  }
  if (step === 46) {
    const price = rnd(2, 8) * 50;
    const desc = [10, 20, 30][rnd(0, 2)];
    return makeNumQ(
      `Un artículo de S/ ${price} tiene ${desc}% de descuento. ¿Cuánto pagas?`,
      price - (price * desc) / 100,
      `Pagas el ${100 - desc}% de ${price}.`,
    );
  }
  if (step === 47) {
    const a = rnd(2, 14);
    const b = rnd(2, 14);
    const mode = rnd(0, 2);
    if (mode === 0) return makeNumQ(`−${a} − ${b} = ?`, -a - b, `Dos deudas se suman y queda negativo.`, true);
    if (mode === 1) return makeNumQ(`−${a} + ${b} = ?`, -a + b, `Resta y manda el signo del mayor.`, true);
    return makeNumQ(`+${a} − ${b} = ?`, a - b, `Resta y manda el signo del mayor.`, true);
  }
  if (step === 48) {
    const a = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1);
    const b = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1);
    return makeNumQ(`(${a}) × (${b}) = ?`, a * b, `Signos iguales dan (+), distintos dan (−).`, true);
  }
  if (step === 49) {
    const a = rnd(2, 9);
    const b = rnd(2, 7);
    const c = rnd(2, 6);
    return makeNumQ(`Calcula: ${a} + ${b} × ${c}`, a + b * c, `Primero multiplica ${b} × ${c} = ${b * c}, luego suma ${a}.`);
  }
  if (step === 50) {
    const base = rnd(2, 5);
    const exp = base <= 3 ? rnd(2, 4) : 2;
    const sq = rnd(3, 9);
    return makeNumQ(
      `Calcula: ${base}^${exp} + √${sq * sq}`,
      Math.pow(base, exp) + sq,
      `${base}^${exp} = ${Math.pow(base, exp)} y √${sq * sq} = ${sq}.`,
    );
  }
  if (step === 51) {
    const a = rnd(2, 6);
    const x = rnd(2, 12);
    const b = rnd(1, 10);
    return makeNumQ(`Resuelve: ${a}x + ${b} = ${a * x + b}`, x, `Pasa ${b} restando y divide entre ${a}.`);
  }

  // Etapa 2, 3, 4, 5, 6, 8 select procedural boosters (mixed with curated!)
  if (step === 56) {
    const n = rnd(120, 890);
    return makeNumQ(`Calcula el Complemento Aritmético CA(${n}):`, 1000 - n, `1000 − ${n} = ${1000 - n}.`, false, [-20, -10, -1, 1, 10, 20]);
  }
  if (step === 61 || step === 62) {
    const o1 = rnd(3, 8);
    const d1 = rnd(4, 12);
    const prod = o1 * d1;
    const o2 = [2, 3, 4, 6, 8].find((k) => k !== o1 && prod % k === 0);
    if (o2) {
      return makeNumQ(
        `${o1} obreros terminan una obra en ${d1} días. ¿En cuántos días la harán ${o2} obreros?`,
        prod / o2,
        `Inversa: ${o1} × ${d1} = ${o2} × x.`,
      );
    }
  }
  if (step === 70) {
    const c = rnd(1, 5) * 1000;
    const r = [4, 5, 6, 8, 10][rnd(0, 4)];
    const tt = rnd(2, 4);
    return makeNumQ(
      `S/ ${c} al ${r}% anual de interés simple durante ${tt} años produce un interés de:`,
      (c * r * tt) / 100,
      `I = C · r · t = ${c} × ${r / 100} × ${tt}.`,
      false,
      [-100, -50, 50, 100, 150],
    );
  }
  if (step === 107) {
    const a = rnd(2, 6);
    const b = rnd(2, 5);
    const c = rnd(2, a + b - 1);
    return makeNumQ(`Simplifica el exponente de x en (x^${a} · x^${b}) / x^${c}:`, a + b - c, `Suma ${a}+${b} y resta ${c}.`);
  }
  if (step === 110) {
    const x = rnd(2, 10);
    const a = rnd(2, 5);
    const b = rnd(1, 6);
    return makeNumQ(`Resuelve: ${a}(x − ${b}) = ${a * (x - b)}`, x, `Divide entre ${a} y suma ${b}.`);
  }
  if (step === 124) {
    const c1 = rnd(1, 4);
    const c2 = rnd(1, 6);
    const a = rnd(1, 3);
    return makeNumQ(
      `Halla el resto de dividir P(x) = x³ + ${c1}x − ${c2} entre (x − ${a}):`,
      a * a * a + c1 * a - c2,
      `Evalúa P(${a}).`,
      true,
    );
  }
  if (step === 148) {
    const a = rnd(2, 7);
    const b = rnd(1, 5);
    const c = rnd(1, 4);
    const d = rnd(2, 7);
    return makeNumQ(
      `Calcula el determinante de [[${a}, ${b}], [${c}, ${d}]]:`,
      a * d - b * c,
      `${a}×${d} − ${b}×${c}.`,
      true,
    );
  }
  if (step === 155) {
    const a1 = rnd(2, 9);
    const r = rnd(2, 6);
    const n = rnd(8, 16);
    return makeNumQ(
      `En la PA ${a1}, ${a1 + r}, ${a1 + 2 * r}..., halla el término ${n}:`,
      a1 + (n - 1) * r,
      `a_${n} = ${a1} + ${n - 1}×${r}.`,
    );
  }
  if (step === 171) {
    const n = rnd(5, 10);
    const names: Record<number, string> = {
      5: 'pentágono',
      6: 'hexágono',
      7: 'heptágono',
      8: 'octógono',
      9: 'nonágono',
      10: 'decágono',
    };
    return makeNumQ(
      `¿Cuántas diagonales en total tiene un ${names[n]} (${n} lados)?`,
      (n * (n - 3)) / 2,
      `D = ${n}(${n} − 3) / 2.`,
    );
  }
  if (step === 198) {
    const x1 = rnd(1, 4);
    const m = rnd(2, 6);
    const dx = rnd(2, 5);
    const y1 = rnd(1, 6);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return makeNumQ(
      `Halla la pendiente de la recta que pasa por (${x1}, ${y1}) y (${x2}, ${y2}):`,
      m,
      `m = (${y2} − ${y1}) / (${x2} − ${x1}).`,
    );
  }
  if (step === 207) {
    const v1 = rnd(6, 18);
    const v2 = rnd(4, 14);
    const tt = rnd(3, 9);
    const dist = (v1 + v2) * tt;
    return makeNumQ(
      `Dos móviles separados ${dist} m van al encuentro a ${v1} m/s y ${v2} m/s. ¿En cuántos segundos se encuentran?`,
      tt,
      `t = ${dist} / (${v1} + ${v2}).`,
    );
  }
  if (step === 219) {
    const m = rnd(2, 6) * 2;
    const v = rnd(3, 9);
    return makeNumQ(
      `Calcula la energía cinética (J) de una masa de ${m} kg que viaja a ${v} m/s:`,
      0.5 * m * v * v,
      `Ec = ½ · ${m} · ${v}².`,
      false,
      [-20, -10, 10, 20, 30],
    );
  }
  if (step === 230) {
    const r = rnd(3, 12);
    const i = rnd(2, 8);
    return makeNumQ(
      `Por un resistor de ${r} Ω circula una corriente de ${i} A. ¿Qué voltaje cae (V)?`,
      r * i,
      `Ley de Ohm: V = I · R = ${i} × ${r}.`,
    );
  }
  if (step === 269) {
    const start = rnd(2, 9);
    const d0 = rnd(2, 5);
    const inc = rnd(2, 3);
    const s1 = start;
    const s2 = s1 + d0;
    const s3 = s2 + d0 + inc;
    const s4 = s3 + d0 + 2 * inc;
    const ans = s4 + d0 + 3 * inc;
    return makeNumQ(
      `Halla el número que continúa: ${s1}, ${s2}, ${s3}, ${s4}, ...`,
      ans,
      `Las diferencias suben de ${inc} en ${inc}.`,
    );
  }

  return null;
}

export function generateTopicQuestion(step: number): TopicQuestion {
  const guide = ALL_TOPIC_GUIDES[step];
  const proc = generateProceduralQuestion(step);
  if (proc) {
    // 75% procedural when available, 25% curated if guide has tuples
    if (!guide?.qs.length || Math.random() < 0.75) {
      return proc;
    }
  }
  if (guide && guide.qs.length > 0) {
    const picked = guide.qs[rnd(0, guide.qs.length - 1)];
    return tupleToQuestion(picked);
  }
  const meta = getTemarioStepByNumber(step);
  return {
    q: `¿A qué etapa pertenece el tema "${meta?.title ?? `Paso ${step}`}"?`,
    opts: shuffleArray([
      meta?.stageName ?? 'Etapa actual',
      'Física Cuántica Avanzada',
      'Astronomía Aplicada',
      'Diseño Gráfico',
    ]),
    ans: meta?.stageName ?? 'Etapa actual',
    hint: `Consulta ${meta?.stageLabel ?? ''}.`,
    inputType: 'choice',
  };
}

export function buildTopicQuiz(step: number, count: number): TopicQuestion[] {
  const guide = ALL_TOPIC_GUIDES[step];
  const out: TopicQuestion[] = [];
  const seenQ = new Set<string>();

  // If the step has no procedural generator and <= count curated items, include all curated items first in shuffled order
  const curated = guide?.qs ? shuffleArray(guide.qs) : [];
  let curatedIdx = 0;

  for (let i = 0; i < count; i++) {
    const proc = generateProceduralQuestion(step);
    if (proc && !seenQ.has(proc.q)) {
      seenQ.add(proc.q);
      out.push(proc);
      continue;
    }
    if (curated.length > 0) {
      const tuple = curated[curatedIdx % curated.length];
      curatedIdx++;
      const tq = tupleToQuestion(tuple);
      seenQ.add(tq.q);
      out.push(tq);
      continue;
    }
    out.push(generateTopicQuestion(step));
  }
  return out;
}

export function calcTopicStars(accPct: number, rpm: number, minAcc = 75): number {
  if (accPct < minAcc) return accPct >= 55 ? 2 : 1;
  if (accPct >= 95 && rpm >= 6) return 5;
  if (accPct >= 88 && rpm >= 4) return 4;
  return 3;
}

export function computeTopicNextReview(
  prevRevIdx: number | undefined,
  pass: boolean,
  nowMs: number = Date.now(),
): { revIdx: number; nextReview: number } {
  const nextIdx = pass ? Math.min((prevRevIdx ?? -1) + 1, REVD.length - 1) : 0;
  return {
    revIdx: nextIdx,
    nextReview: nowMs + REVD[nextIdx] * 864e5,
  };
}

export function mergeTopicSavedErrors(
  existing: TopicSavedError[],
  incoming: TopicSavedError[],
): TopicSavedError[] {
  const map = new Map<string, TopicSavedError>();
  for (const e of existing) map.set(e.q, e);
  for (const e of incoming) map.set(e.q, e);
  const arr = [...map.values()];
  return arr.length > 12 ? arr.slice(-12) : arr;
}

export function getTopicMasteryStatus(
  progress: TopicStepProgress | undefined,
  isCheckedInTemario: boolean,
  nowMs: number = Date.now(),
): { label: string; color: string } {
  if (!progress?.passedAt) {
    if (isCheckedInTemario) return { label: 'Dominado', color: '#86efac' };
    if (progress?.studied || progress?.practiced || progress?.g1 || progress?.g2) {
      return { label: 'En curso', color: '#f0abfc' };
    }
    return { label: 'Sin aprender', color: '#a19bb5' };
  }
  const nextRev = progress.nextReview ?? nowMs;
  const overdueDays = (nowMs - nextRev) / 864e5;
  if (overdueDays > 3) return { label: 'Por repasar', color: '#fda4af' };
  if (overdueDays > 0 || (progress.lastStars ?? 0) < 4) return { label: 'Medio', color: '#fcd34d' };
  return { label: 'Fuerte', color: '#86efac' };
}

export function getDueTemarioSteps(
  topicStudy: TopicStudyState,
  nowMs: number = Date.now(),
): TemarioFlatStep[] {
  const due: TemarioFlatStep[] = [];
  for (const [key, prog] of Object.entries(topicStudy)) {
    if (!prog?.passedAt || !prog.nextReview || prog.nextReview > nowMs) continue;
    const stepNum = Number(key.replace('step_', ''));
    const meta = getTemarioStepByNumber(stepNum);
    if (meta) due.push(meta);
  }
  return due.sort((a, b) => a.step - b.step);
}





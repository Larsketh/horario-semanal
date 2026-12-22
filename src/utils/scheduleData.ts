import type {
  BasicLesson,
  PlanMonth,
  RutaStepConfig,
  RutaStepDef,
  ScheduleCell,
  ScheduleRow,
  StudyProgressState,
  TemarioCourse,
} from './types';

export const DAY_COLUMNS = [
  { jsDay: 1, name: 'Lunes' },
  { jsDay: 2, name: 'Martes' },
  { jsDay: 3, name: 'Miércoles' },
  { jsDay: 4, name: 'Jueves' },
  { jsDay: 5, name: 'Viernes' },
  { jsDay: 6, name: 'Sábado' },
  { jsDay: 0, name: 'Domingo' },
] as const;

const cell = (
  tag: ScheduleCell['tag'],
  emoji: string,
  title: string,
  subtitle?: string,
): ScheduleCell => ({ tag, emoji, title, subtitle });

const cont = (title: string): ScheduleCell => ({
  tag: 'neutral',
  emoji: '',
  title,
  isContinuation: true,
});

const repeat = (count: number, item: ScheduleCell): ScheduleCell[] =>
  Array.from({ length: count }, () => ({ ...item }));

export const SCHEDULE_ROWS: ScheduleRow[] = [
  {
    startMin: 420,
    endMin: 480,
    label: '7:00 – 8:00 AM',
    cells: [
      ...repeat(5, cell('neutral', '🌅', 'Despertar 7:00', 'Ventilar + Ducha fría 5m + Desayuno')),
      cell('neutral', '🛏️', 'Despertar 8:00', 'Ducha fresca + Desayuno'),
      cell('neutral', '🛏️', 'Despertar 8:00', 'Quitar sábanas + Desayuno'),
    ],
  },
  {
    startMin: 480,
    endMin: 525,
    label: '8:00 – 8:45 AM',
    cells: [
      cell('study', '🔢', 'Tabla 2', 'Aritmética · Tablas del 2, 5 y 10'),
      cell('study', '➕', 'Números Negativos', 'Álgebra · Deudas + Minijuegos'),
      cell('study', '🍕', 'Fracciones', 'Aritmética · Partes de pizza'),
      cell('study', '⚖️', 'Despejar X', 'Álgebra · Número oculto'),
      cell('study', '🎯', 'Repaso de la Semana', 'Aritmética + Álgebra'),
      cell('study', '🏆', 'Test Semanal', '8:30–9:30 (Nota /20)'),
      cell('clean', '🧺', 'Lavar Sábanas', '8:45–10:30 (Sol temprano)'),
    ],
  },
  {
    startMin: 525,
    endMin: 545,
    label: '8:45 – 9:05 AM',
    cells: [
      ...repeat(5, cell('free', '💧', 'Pausa + Agua', 'Hidratar (20m)')),
      cont('⬇️ (sigue test)'),
      cont('⬇️ (sigue lavado)'),
    ],
  },
  {
    startMin: 545,
    endMin: 590,
    label: '9:05 – 9:50 AM',
    cells: [
      cell('study', '📖', 'Sustantivo y Verbo', 'Lenguaje y Comunicación'),
      cell('study', '✍️', 'Adjetivo y Adverbio', 'Lenguaje y Comunicación'),
      cell('study', '🧩', 'Sujeto y Predicado', 'Lenguaje y Comunicación'),
      cell('study', '📚', 'Idea Principal', 'Lenguaje y Comunicación'),
      cell('study', '💻', 'Algoritmos + Inglés', 'Razonamiento Matemático'),
      cell('study', '📊', 'Ver Progreso', '9:30–10:15 (Corregir)'),
      cont('⬇️ (tender al sol)'),
    ],
  },
  {
    startMin: 590,
    endMin: 780,
    label: '9:50 – 1:00 PM',
    cells: [
      ...repeat(5, cell('free', '🎮', 'Libre Mañana', 'Premio 3h 10m')),
      cell('exercise', '💪', 'Calistenia Full', '10:30 – 12:30 PM'),
      cell('free', '🎮', 'Libre Mañana', '10:30 – 1:00 PM'),
    ],
  },
  {
    startMin: 780,
    endMin: 885,
    label: '1:00 – 2:45 PM',
    cells: [
      ...repeat(5, cell('neutral', '🍽️', 'Almuerzo + Trastes', 'Lavar al toque (evita olor)')),
      cell('neutral', '🚿', 'Ducha + Almuerzo', '12:30 – 2:15 PM'),
      cell('neutral', '🍽️', 'Almuerzo + Trastes', '1:00 – 2:30 PM'),
    ],
  },
  {
    startMin: 885,
    endMin: 975,
    label: '2:45 – 4:15 PM',
    cells: [
      ...repeat(5, cell('free', '🎮', 'Libre Sombra', 'Hora pico calor (1h 30m)')),
      cell('free', '🎮', 'Libre Sombra', '2:15 – 4:30 PM'),
      cell('free', '🎮', 'Libre Sombra', '2:30 – 4:30 PM'),
    ],
  },
  {
    startMin: 975,
    endMin: 1020,
    label: '4:15 – 5:00 PM',
    cells: [
      cell('study', '🔁', 'Práctica sin ver (Ctrl)', 'Repaso y juegos del tema de hoy'),
      cell('study', '🔁', 'Práctica sin ver (Ctrl)', 'Repaso y juegos del tema de hoy'),
      cell('study', '🔁', 'Práctica sin ver (Ctrl)', 'Repaso y juegos del tema de hoy'),
      cell('study', '🔁', 'Práctica sin ver (Ctrl)', 'Repaso y juegos del tema de hoy'),
      cell('study', '🔁', 'Práctica sin ver (Ctrl)', 'Repaso y juegos del tema de hoy'),
      cell('clean', '🧹', 'Limpieza Profunda*', '4:30–6:00 (Ya bajó sol)'),
      cell('clean', '🛏️', 'Poner Sábanas', '4:30–5:30 + Orden cuarto'),
    ],
  },
  {
    startMin: 1020,
    endMin: 1080,
    label: '5:00 – 6:00 PM',
    cells: [
      cell('exercise', '💪', 'Calistenia', 'Empuje + Core'),
      cell('exercise', '💪', 'Calistenia', 'L-Sit + Core'),
      cell('exercise', '💪', 'Calistenia', 'Tirón'),
      cell('exercise', '💪', 'Calistenia', 'Piernas + Movilidad'),
      cell('exercise', '💪', 'Calistenia', 'Full Body'),
      cont('⬇️ (sigue limpieza)'),
      cell('free', '🎮', 'Libre Tarde', '5:30 – 7:00 PM'),
    ],
  },
  {
    startMin: 1080,
    endMin: 1105,
    label: '6:00 – 6:25 PM',
    cells: [
      cell('clean', '🧹', 'Cuarto + Ropa Sudada', 'Tender/lavar ropa + orden'),
      cell('clean', '🧹', 'Escaleras + Pasadizo', 'Barrer + trapear fresco'),
      cell('clean', '🧹', 'Estufa + Mesones', 'Cocina sin grasa'),
      cell('clean', '🧹', 'Sala + Comedor', 'Barrer + trapear fresco'),
      cell('clean', '🧹', 'Escaleras + Pasadizo', 'Barrer + trapear fresco'),
      cell('free', '🎮', 'Libre', '6:00 – 7:00 PM'),
      cont('⬇️ (sigue libre)'),
    ],
  },
  {
    startMin: 1105,
    endMin: 1130,
    label: '6:25 – 6:50 PM',
    cells: [
      ...repeat(5, cell('neutral', '🚿', 'Ducha Post-Entreno', 'Quitar sudor + ropa limpia')),
      ...repeat(2, cell('neutral', '🚿', 'Ducha Fresca', '6:30 – 7:00 PM')),
    ],
  },
  {
    startMin: 1130,
    endMin: 1170,
    label: '6:50 – 7:30 PM',
    cells: [
      ...repeat(5, cell('free', '🍎', 'Snack + Fresco', '40m descanso')),
      ...repeat(2, cell('neutral', '🍽️', 'Cena', '7:00 – 8:00 PM')),
    ],
  },
  {
    startMin: 1170,
    endMin: 1200,
    label: '7:30 – 8:00 PM',
    cells: [
      ...repeat(5, cell('neutral', '🍲', 'Cena')),
      ...repeat(2, cont('⬇️ (sigue cena)')),
    ],
  },
  {
    startMin: 1200,
    endMin: 1215,
    label: '8:00 – 8:15 PM',
    cells: [
      ...repeat(5, cell('clean', '🗑️', 'Trastes + Basura', 'Sacar orgánicos (evita moscas)')),
      ...repeat(2, cell('clean', '🗑️', 'Trastes + Basura', 'Dejar cocina limpia')),
    ],
  },
  {
    startMin: 1215,
    endMin: 1320,
    label: '8:15 – 10:00 PM',
    cells: [
      ...repeat(4, cell('free', '🎮', 'Libre Noche', 'Ocio fresco (1h 45m)')),
      cell('free', '🎮', 'Libre Noche', 'Ocio viernes (1h 45m)'),
      ...repeat(2, cell('free', '🎮', 'Libre Noche', '8:15 – 10:00 PM')),
    ],
  },
  {
    startMin: 1320,
    endMin: 1350,
    label: '10:00 – 10:30 PM',
    cells: [
      ...repeat(5, cell('neutral', '🪥', 'Enjuague + Higiene', 'Dientes + cara fresca + música')),
      ...repeat(2, cell('neutral', '🛏️', 'Higiene + Sueño')),
    ],
  },
  {
    startMin: 1350,
    endMin: 1860,
    label: '10:30 PM',
    cells: [
      ...repeat(5, cell('sleep', '💤', 'DORMIR', 'Cuarto ventilado (8h 30m)')),
      cell('sleep', '💤', 'DORMIR', 'Cuarto ventilado (9h 30m)'),
      cell('sleep', '💤', 'DORMIR', 'Cuarto ventilado (8h 30m)'),
    ],
  },
];

export const BASIC_LESSONS: Record<string, BasicLesson> = {
  Fracciones: {
    title: 'Clase 1: ¿Qué es una Fracción?',
    intro: 'Es partir algo entero (como una pizza o una barra de chocolate) en pedazos del mismo tamaño.',
    examples: [
      'Número de abajo: En cuántos pedazos cortas la pizza',
      'Número de arriba: Cuántos pedazos te comes',
      'Ejemplo 3/4: Cortas en 4 partes y agarras 3',
    ],
    rule: 'Si los pedazos son del mismo tamaño (mismo número abajo), solo sumas o restas los de arriba.',
  },
  'Despejar X': {
    title: 'Clase 1: ¿Qué es la letra X?',
    intro:
      'La X es simplemente una caja cerrada con un número escondido adentro. Tu trabajo es abrir la caja y descubrir qué número es.',
    examples: [
      'X + 3 = 10 → ¿Qué número + 3 da 10? La X vale 7',
      '2 · X = 12 → ¿Qué número multiplicado por 2 da 12? La X vale 6',
      'Truco: Lo que está sumando pasa al otro lado restando',
    ],
    rule: 'Siempre deja la X sola a un lado del signo (=) pasando los números con la operación contraria.',
  },
  'Repaso de la Semana': {
    title: 'Clase 1: Repaso de tus Primeras Bases',
    intro: 'Hoy juntas todo lo más básico de la semana antes del Test de mañana sábado:',
    examples: [
      '1) Sumas completando a 10 + Tabla del 2',
      '2) Negativos como deudas (+ y -)',
      '3) Fracciones como pedazos + Descubrir la X',
    ],
    rule: 'No busques velocidad aún; primero asegúrate de entender por qué sale cada resultado.',
  },
  'Sustantivo y Verbo': {
    title: 'Clase 1: Sustantivo y Verbo (La base de toda frase)',
    intro:
      'Para escribir bien o programar con claridad, primero debes distinguir entre las COSAS y las ACCIONES.',
    examples: [
      'Sustantivo = El nombre de algo (laptop, Pisco, perro, código)',
      'Verbo = La acción que hace (programar, correr, estudiar, comer)',
      'Ejemplo: "Carlos (sustantivo) estudia (verbo)"',
    ],
    rule: 'Truco: Si puedes poner "yo, tú, él" delante de la palabra (yo estudio, él programa), es un VERBO.',
  },
  'Adjetivo y Adverbio': {
    title: 'Clase 1: ¿Qué es un Adjetivo?',
    intro:
      'El adjetivo es la palabra que describe o da características a un sustantivo (cómo es o cómo está).',
    examples: [
      'Laptop RÁPIDA (¿cómo es la laptop? rápida)',
      'Verano CALUROSO (¿cómo es el verano? caluroso)',
      'Código LIMPIO (¿cómo es el código? limpio)',
    ],
    rule: 'Siempre va pegado al sustantivo para darle detalles.',
  },
  'Sujeto y Predicado': {
    title: 'Clase 1: Quién hace qué (Sujeto y Predicado)',
    intro: 'Toda idea completa tiene dos mitades: quién realiza la acción y qué es lo que hace.',
    examples: [
      'Sujeto: ¿De quién hablamos? → "El viento de Paracas"',
      'Predicado: ¿Qué hace? → "sopla fuerte en la tarde"',
      'Regla: El verbo siempre vive dentro del predicado',
    ],
    rule: 'Pregúntale "¿Quién?" al verbo y encontrarás el sujeto al instante.',
  },
  'Idea Principal': {
    title: 'Clase 1: Sacar la Idea Principal',
    intro:
      'Leer rápido no sirve si al terminar no sabes qué leíste. Hoy entrenas resumir en una sola frase.',
    examples: [
      'Paso 1: Lee el párrafo completo sin detenerte',
      'Paso 2: Pregúntate "¿De qué trata esto en 3 palabras?"',
      'Paso 3: Escribe la idea central con tus propias palabras',
    ],
    rule: 'Si puedes explicarlo en 2 líneas simples, realmente lo entendiste.',
  },
  'Algoritmos + Inglés': {
    title: 'Clase 1: Algoritmos Básicos + Inglés Tech',
    intro:
      'Una computadora no adivina: sigue pasos exactos uno detrás de otro. Eso se llama Algoritmo.',
    examples: [
      'Algoritmo: Receta paso a paso (1. Abrir laptop → 2. Entrar a clase)',
      'Input = Entrada de datos | Output = Resultado en pantalla',
      'If = Si pasa algo... | Loop = Repetir una acción',
    ],
    rule: 'En Ingeniería de Software, dividir un problema grande en pasitos pequeños es tu superpoder.',
  },
};

export const REVD = [1, 3, 7, 14, 30] as const;

export const RUTA_STEPS: RutaStepDef[] = [
  { key: 'intro', label: 'Introducción', emoji: '📖' },
  { key: 'guiada', label: 'Práctica guiada', emoji: '🧭' },
  { key: 'revision', label: 'Revisión de errores', emoji: '🔍' },
  { key: 'crono', label: 'Práctica con tiempo', emoji: '⏱️' },
  { key: 'juego', label: 'Juego contrarreloj', emoji: '🎈' },
  { key: 'test', label: 'Test final', emoji: '🏆' },
];

export const RUTA_CFG: Record<'crono' | 'juego' | 'test', RutaStepConfig> = {
  crono: {
    label: 'Práctica con tiempo',
    n: 15,
    mode: 'type',
    min: { acc: 80, rpm: 6, obj: 12 },
  },
  juego: {
    label: 'Juego contrarreloj',
    n: 20,
    mode: 'choice',
    limit: 60,
    min: { acc: 85, rpm: 10, obj: 20 },
  },
  test: {
    label: 'Test final',
    n: 20,
    mode: 'type',
    max: 12,
    min: { acc: 90, rpm: 8, obj: 15 },
  },
};

export const TEMAS_META = {
  t1: {
    id: 't1' as const,
    name: 'Tablas del 2, 5 y 10',
    emoji: '🔢',
    curso: 'Aritmética',
  },
};

export const HINT_T1: Record<2 | 5 | 10, string> = {
  2: 'El doble: suma el número consigo mismo (2 × 7 = 7 + 7 = 14).',
  5: 'Mitad de ×10: 5 × 8 = 80 ÷ 2 = 40. Con un par termina en 0, con un impar en 5.',
  10: 'Agrega un cero al número (10 × 7 = 70).',
};

export const PLAN_MONTHS: PlanMonth[] = [
  {
    month: 'Diciembre 2026',
    phase: 'Fase 1 · Bases y cálculo mental',
    hours: '2,5 – 3 h por día',
    items: [
      'Tablas del 2 al 10 sin dudar',
      'División mental (la tabla al revés)',
      'Suma y resta mental',
      'Multiplicación mental: doble, mitad, ×10, ×5, ×11',
      'Test semanal cada sábado (meta: 16/20)',
    ],
  },
  {
    month: 'Enero 2027',
    phase: 'Fase 1 · Aritmética base',
    hours: '3 h por día',
    items: [
      'Fracciones y decimales',
      'Porcentajes',
      'Potencias y raíces',
      'MCD, MCM y divisibilidad',
      'Lenguaje: sustantivo, verbo, adjetivo, sujeto y predicado',
      'Simulacro diagnóstico de fin de mes',
    ],
  },
  {
    month: 'Febrero 2027',
    phase: 'Fase 2 · Álgebra',
    hours: '4 h por día',
    items: [
      'Ley de signos y operaciones con enteros',
      'Leyes de exponentes',
      'Ecuaciones de primer grado',
      'Polinomios y productos notables',
      'Factorización',
      'Razonamiento: series y ordenamientos',
    ],
  },
  {
    month: 'Marzo 2027',
    phase: 'Fase 2 · Geometría y razonamiento',
    hours: '4 h por día',
    items: [
      'Ángulos y rectas',
      'Triángulos y cuadriláteros',
      'Perímetros y áreas',
      'La circunferencia',
      'Razonamiento Verbal: sinónimos, antónimos, analogías',
      'Simulacro de Matemática',
    ],
  },
  {
    month: 'Abril 2027',
    phase: 'Fase 3 · Álgebra II, Trigonometría y Física',
    hours: '5 h por día',
    items: [
      'Ecuaciones de 2.º grado e inecuaciones',
      'Funciones y sistemas de ecuaciones',
      'Trigonometría: razones y ángulos notables',
      'Física: magnitudes y vectores',
      'Física: MRU',
    ],
  },
  {
    month: 'Mayo 2027',
    phase: 'Fase 3 · Física, Química y Geometría II',
    hours: '5 h por día',
    items: [
      'Física: MRUV y caída libre',
      'Física: leyes de Newton',
      'Física: trabajo y energía',
      'Química: materia y átomo',
      'Química: tabla periódica y enlaces',
      'Geometría: semejanza',
    ],
  },
  {
    month: 'Junio 2027',
    phase: 'Fase 4 · Química, Física y cultura general',
    hours: '6 h por día',
    items: [
      'Química: nomenclatura y reacciones',
      'Química: estequiometría y soluciones',
      'Física: calor y electricidad',
      'Matemática: logaritmos y combinatoria',
      'Cultura general: Historia, Geografía y Literatura',
      'Simulacro completo UNI (las 3 pruebas)',
    ],
  },
  {
    month: 'Julio 2027',
    phase: 'Fase 4 · Repaso e inscripción',
    hours: '6 h por día',
    items: [
      'Repaso de Matemática con problemas tipo UNI',
      'Repaso de Física y Química',
      'Aptitud académica: razonamiento verbal y matemático',
      '1 simulacro completo por semana',
      'Corregir y reforzar los errores de cada simulacro',
      'Inscribirte antes del cierre (el año pasado fue el 31 de julio)',
    ],
  },
  {
    month: 'Agosto 2027',
    phase: 'Fase 5 · Examen de admisión',
    hours: '4 h por día',
    items: [
      'Simulacros finales (las 3 pruebas)',
      'Repasar solo tus errores frecuentes',
      'Bajar el ritmo y dormir bien los últimos 3 días',
      'Confirmar sede, horario y documentos',
      'Rendir el examen de admisión UNI',
    ],
  },
];

const stepItem = (step: number, title: string) => ({ step, title });

import { RAW_CURSOS } from './newCursos';
export const TEMARIO_DATA: TemarioCourse[] = (() => {
  let nextStep = 1;
  return RAW_CURSOS.map(([id, stageLabel, name, emoji, secs]) => {
    const start = nextStep;
    const sections = secs.map(([heading, titles]) => ({ heading, items: titles.map((t) => stepItem(nextStep++, t)) }));
    return { id, stageLabel, name, range: `Pasos ${start} – ${nextStep - 1}`, emoji, sections };
  });
})();

export function getCourseTopics(course: TemarioCourse) {
  return course.sections.flatMap((sec) => sec.items);
}

export function getTemarioProgressSummary(checkedMap: Record<string, number>) {
  let done = 0;
  let total = 0;
  for (const course of TEMARIO_DATA) {
    for (const item of getCourseTopics(course)) {
      total += 1;
      if (checkedMap[`step_${item.step}`]) done += 1;
    }
  }
  return {
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
  };
}

export const PISCO_TIPS = [
  {
    title: '🚿 Regla Calor Pisco:',
    body: 'Ducha rápida 5m al despertar + ducha completa 6:25 PM después de limpiar (nunca antes).',
  },
  {
    title: '🗑️ Cero Olores/Moscas:',
    body: 'Trastes se lavan apenas terminas de almorzar/cenar y basura orgánica sale 8:00 PM.',
  },
  {
    title: '☀️ Limpieza sin Sol:',
    body: 'Tareas físicas movidas a las 6:00 PM o 4:30 PM cuando baja el calor.',
  },
];

export function getActiveScheduleState(now: Date): {
  jsDay: number;
  colIndex: number;
  activeRowStart: number | null;
} {
  let jsDay = now.getDay();
  let currentMins = now.getHours() * 60 + now.getMinutes();
  if (currentMins < 420) {
    currentMins += 1440;
    jsDay = (jsDay + 6) % 7;
  }
  const colIndex = jsDay === 0 ? 6 : jsDay - 1;
  const activeRow = SCHEDULE_ROWS.find(
    (r) => currentMins >= r.startMin && currentMins < r.endMin,
  );
  return {
    jsDay,
    colIndex,
    activeRowStart: activeRow ? activeRow.startMin : null,
  };
}

export function formatClock12h(now: Date): { time: string; date: string } {
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  const pad = (n: number) => String(n).padStart(2, '0');
  const time = `${pad(h12)}:${pad(minutes)}:${pad(seconds)} ${ampm}`;
  const date = now.toLocaleDateString('es-PE', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return { time, date };
}

export function getDaysUntilUniExam(now: Date = new Date()): number {
  const target = new Date(2027, 7, 10);
  return Math.ceil((target.getTime() - now.getTime()) / 864e5);
}

export function getMorningProgressSummary(st: StudyProgressState): {
  done: number;
  total: number;
  pct: number;
} {
  const steps = [
    st.t2.g1,
    st.t2.g2,
    st.t2.ex,
    st.neg.g1,
    st.neg.g2,
    st.neg.ex,
    st.mental.g1,
    st.mental.g2,
    st.mental.ex,
  ];
  const done = steps.filter(Boolean).length;
  const total = steps.length;
  return { done, total, pct: Math.round((done / total) * 100) };
}


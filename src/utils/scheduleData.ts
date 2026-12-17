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
      cell('study', '🧠', 'Suma Mental', 'Aritmética · 2, 3, 4 cifras y listas'),
      cell('study', '🔁', 'Práctica Martes', 'Negativos + Adjetivo'),
      cell('study', '🔁', 'Práctica Miércoles', 'Fracciones + Oración'),
      cell('study', '🔁', 'Práctica Jueves', 'Hallar X + Lectura'),
      cell('free', '🎉', 'Tarde Libre', 'Premio semanal'),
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

export const TEMARIO_DATA: TemarioCourse[] = [
  {
    id: 'etapa-1',
    stageLabel: 'Etapa 1',
    name: 'Cálculo Mental y Base Numérica',
    range: 'Pasos 1 – 51',
    emoji: '🧮',
    sections: [
      {
        heading: 'A. Tablas de multiplicar (en este orden)',
        items: [
          stepItem(1, 'Tabla del 2 (los dobles)'),
          stepItem(2, 'Tabla del 10'),
          stepItem(3, 'Tabla del 5'),
          stepItem(4, 'Tabla del 4'),
          stepItem(5, 'Tabla del 3'),
          stepItem(6, 'Tabla del 9 (con truco)'),
          stepItem(7, 'Tabla del 6'),
          stepItem(8, 'Tabla del 8'),
          stepItem(9, 'Tabla del 7'),
          stepItem(10, 'Repaso salteado de todas las tablas, ya con velocidad'),
          stepItem(11, 'Cuadrados del 1 al 15 (12² = 144, etc.)'),
        ],
      },
      {
        heading: 'B. División mental',
        items: [
          stepItem(12, 'La división como la tabla al revés'),
          stepItem(13, 'Divisiones exactas de las tablas'),
          stepItem(14, 'Dividir entre 2, 5 y 10'),
          stepItem(15, '2 cifras entre 1 cifra (84 ÷ 4)'),
          stepItem(16, '3 cifras entre 1 cifra'),
          stepItem(17, 'División con residuo'),
          stepItem(18, 'Criterios de divisibilidad (2, 3, 5, 9 y 10)'),
        ],
      },
      {
        heading: 'C. Suma mental',
        items: [
          stepItem(19, 'Completar a 10 y a 100'),
          stepItem(20, 'Sumar 2 cifras'),
          stepItem(21, 'Sumar 3 cifras'),
          stepItem(22, 'Sumar 4 cifras'),
          stepItem(23, 'Listas largas (cazar parejas que suman 10)'),
        ],
      },
      {
        heading: 'D. Resta mental',
        items: [
          stepItem(24, 'Restar contando hacia arriba'),
          stepItem(25, 'Restar 2 cifras'),
          stepItem(26, 'Restar 3 cifras'),
          stepItem(27, 'Restar por compensación (restar 9, 99, 999)'),
        ],
      },
      {
        heading: 'E. Multiplicación mental',
        items: [
          stepItem(28, '× 10, × 100 y × 1000'),
          stepItem(29, 'Doble y mitad'),
          stepItem(30, '× 5 (mitad de × 10)'),
          stepItem(31, '× 11'),
          stepItem(32, 'Descomponer (23 × 4 = 20 × 4 + 3 × 4)'),
          stepItem(33, '2 cifras × 1 cifra'),
          stepItem(34, '2 cifras × 2 cifras'),
          stepItem(35, 'Cuadrado de números que terminan en 5 (35², 75²)'),
          stepItem(36, 'Estimar resultados'),
        ],
      },
      {
        heading: 'F. Fracciones, decimales y porcentajes',
        items: [
          stepItem(37, 'Qué es una fracción'),
          stepItem(38, 'Fracciones equivalentes y simplificar'),
          stepItem(39, 'Sumar y restar fracciones'),
          stepItem(40, 'Multiplicar y dividir fracciones'),
          stepItem(41, 'Leer y comparar decimales'),
          stepItem(42, 'Operaciones con decimales'),
          stepItem(43, 'Pasar de fracción a decimal y al revés'),
          stepItem(44, 'Porcentajes clave: 10%, 50%, 25% y 1%'),
          stepItem(45, 'Porcentaje de una cantidad'),
          stepItem(46, 'Aumentos y descuentos'),
        ],
      },
      {
        heading: 'G. Enteros y primeras ecuaciones',
        items: [
          stepItem(47, 'Ley de signos en suma y resta'),
          stepItem(48, 'Multiplicación y división con signos'),
          stepItem(49, 'Orden de las operaciones (paréntesis, potencias, × ÷, + −)'),
          stepItem(50, 'Potencias y raíces básicas'),
          stepItem(51, 'Despejar X'),
        ],
      },
    ],
  },
  {
    id: 'etapa-2',
    stageLabel: 'Etapa 2',
    name: 'Aritmética',
    range: 'Pasos 52 – 96',
    emoji: '🔢',
    sections: [
      {
        heading: 'A. Numeración y operaciones',
        items: [
          stepItem(52, 'Sistema decimal y valor posicional'),
          stepItem(53, 'Cambio de base (binario y otras)'),
          stepItem(54, 'Conteo de números y de cifras'),
          stepItem(55, 'Cuatro operaciones: propiedades y sumas especiales'),
          stepItem(56, 'Complemento aritmético'),
          stepItem(57, 'Cantidad de cifras de un producto y de un cociente'),
        ],
      },
      {
        heading: 'B. Razones y proporcionalidad',
        items: [
          stepItem(58, 'Razón aritmética y geométrica'),
          stepItem(59, 'Proporciones (aritmética, geométrica y armónica)'),
          stepItem(60, 'Serie de razones iguales'),
          stepItem(61, 'Magnitudes directa e inversamente proporcionales'),
          stepItem(62, 'Regla de tres simple'),
          stepItem(63, 'Regla de tres compuesta'),
          stepItem(64, 'Reparto proporcional'),
          stepItem(65, 'Regla de compañía'),
        ],
      },
      {
        heading: 'C. Tanto por cuanto y matemática comercial',
        items: [
          stepItem(66, 'Tanto por ciento y tanto por uno'),
          stepItem(67, 'Aumentos y descuentos sucesivos'),
          stepItem(68, 'Costo, venta, ganancia y precio de lista'),
          stepItem(69, 'IGV'),
          stepItem(70, 'Interés simple'),
          stepItem(71, 'Interés compuesto y tasas (TEM y TEA)'),
          stepItem(72, 'Descuento comercial y racional'),
          stepItem(73, 'Mezclas y regla del aspa'),
          stepItem(74, 'Aleaciones y quilates'),
        ],
      },
      {
        heading: 'D. Divisibilidad y números',
        items: [
          stepItem(75, 'Múltiplos y divisores'),
          stepItem(76, 'Criterios de divisibilidad avanzados'),
          stepItem(77, 'Restos potenciales'),
          stepItem(78, 'Números primos y criba de Eratóstenes'),
          stepItem(79, 'Descomposición en factores primos'),
          stepItem(80, 'Cantidad, suma y producto de divisores'),
          stepItem(81, 'MCD y MCM (métodos y propiedades)'),
          stepItem(82, 'Algoritmo de Euclides'),
          stepItem(83, 'Fracciones: clases y propiedades'),
          stepItem(84, 'Decimales exactos, periódicos puros y mixtos'),
          stepItem(85, 'Fracción generatriz'),
          stepItem(86, 'Cuadrados y cubos perfectos'),
          stepItem(87, 'Raíz cuadrada y raíz cúbica entera'),
        ],
      },
      {
        heading: 'E. Estadística y conteo',
        items: [
          stepItem(88, 'Tablas de frecuencias'),
          stepItem(89, 'Gráficos estadísticos'),
          stepItem(90, 'Media, mediana y moda'),
          stepItem(91, 'Varianza y desviación estándar'),
          stepItem(92, 'Principios de conteo y factorial'),
          stepItem(93, 'Permutaciones'),
          stepItem(94, 'Combinaciones'),
          stepItem(95, 'Probabilidad básica'),
          stepItem(96, 'Probabilidad condicional y eventos independientes'),
        ],
      },
    ],
  },
  {
    id: 'etapa-3',
    stageLabel: 'Etapa 3',
    name: 'Álgebra',
    range: 'Pasos 97 – 160',
    emoji: '⚖️',
    sections: [
      {
        heading: 'A. Lógica y conjuntos',
        items: [
          stepItem(97, 'Proposiciones y conectores lógicos'),
          stepItem(98, 'Tablas de verdad, tautología y contradicción'),
          stepItem(99, 'Leyes lógicas y simplificación'),
          stepItem(100, 'Cuantificadores'),
          stepItem(101, 'Conjuntos: notación y relaciones'),
          stepItem(102, 'Operaciones entre conjuntos'),
          stepItem(103, 'Conjunto potencia y producto cartesiano'),
          stepItem(104, 'Cardinalidad y problemas con diagramas'),
        ],
      },
      {
        heading: 'B. Números reales y expresiones',
        items: [
          stepItem(105, 'Axiomas de los reales y desigualdades'),
          stepItem(106, 'Intervalos'),
          stepItem(107, 'Leyes de exponentes'),
          stepItem(108, 'Productos notables'),
          stepItem(109, 'Operaciones binarias y tablas'),
        ],
      },
      {
        heading: 'C. Ecuaciones e inecuaciones',
        items: [
          stepItem(110, 'Ecuaciones de primer grado'),
          stepItem(111, 'Planteo de ecuaciones'),
          stepItem(112, 'Ecuación cuadrática y fórmula general'),
          stepItem(113, 'Propiedades de las raíces'),
          stepItem(114, 'Ecuaciones bicuadráticas y recíprocas'),
          stepItem(115, 'Inecuaciones de primer grado'),
          stepItem(116, 'Inecuaciones cuadráticas y puntos críticos'),
          stepItem(117, 'Inecuaciones de grado superior y racionales'),
          stepItem(118, 'Ecuaciones e inecuaciones con radicales'),
          stepItem(119, 'Valor absoluto'),
        ],
      },
      {
        heading: 'D. Polinomios',
        items: [
          stepItem(120, 'Polinomios, grado y valor numérico'),
          stepItem(121, 'Polinomios especiales'),
          stepItem(122, 'Operaciones con polinomios'),
          stepItem(123, 'División: Horner y Ruffini'),
          stepItem(124, 'Teorema del resto y del factor'),
          stepItem(125, 'Cocientes notables'),
          stepItem(126, 'Factorización: factor común e identidades'),
          stepItem(127, 'Aspa simple, doble y doble especial'),
          stepItem(128, 'MCD y MCM de polinomios'),
          stepItem(129, 'Radicales dobles y racionalización'),
        ],
      },
      {
        heading: 'E. Funciones',
        items: [
          stepItem(130, 'Dominio y rango'),
          stepItem(131, 'Función lineal y afín'),
          stepItem(132, 'Función cuadrática'),
          stepItem(133, 'Valor absoluto, raíz cuadrada y máximo entero'),
          stepItem(134, 'Función par, impar, inyectiva, sobreyectiva y biyectiva'),
          stepItem(135, 'Operaciones y composición'),
          stepItem(136, 'Técnicas de graficación'),
          stepItem(137, 'Función inversa'),
          stepItem(138, 'Ecuaciones polinomiales y Cardano-Viète'),
        ],
      },
      {
        heading: 'F. Exponencial y logaritmo',
        items: [
          stepItem(139, 'Función exponencial'),
          stepItem(140, 'Logaritmo y sus propiedades'),
          stepItem(141, 'Ecuaciones e inecuaciones exponenciales y logarítmicas'),
        ],
      },
      {
        heading: 'G. Números complejos',
        items: [
          stepItem(142, 'Unidad imaginaria y forma binomial'),
          stepItem(143, 'Operaciones, conjugado y módulo'),
          stepItem(144, 'Forma polar y exponencial'),
          stepItem(145, 'De Moivre y raíces'),
        ],
      },
      {
        heading: 'H. Matrices y sistemas',
        items: [
          stepItem(146, 'Matrices: tipos y operaciones'),
          stepItem(147, 'Transpuesta, traza y simetría'),
          stepItem(148, 'Determinantes'),
          stepItem(149, 'Matriz inversa por adjunta'),
          stepItem(150, 'Sistemas 2×2'),
          stepItem(151, 'Sistemas 3×3 y regla de Cramer'),
          stepItem(152, 'Método de Gauss y Rouché-Frobenius'),
          stepItem(153, 'Inecuaciones con dos variables'),
          stepItem(154, 'Programación lineal'),
        ],
      },
      {
        heading: 'I. Sucesiones y series',
        items: [
          stepItem(155, 'Progresión aritmética'),
          stepItem(156, 'Progresión geométrica'),
          stepItem(157, 'Sumas notables'),
          stepItem(158, 'Series telescópicas'),
          stepItem(159, 'Límite de sucesiones y el número e'),
          stepItem(160, 'Binomio de Newton'),
        ],
      },
    ],
  },
  {
    id: 'etapa-4',
    stageLabel: 'Etapa 4',
    name: 'Geometría',
    range: 'Pasos 161 – 203',
    emoji: '📐',
    sections: [
      {
        heading: 'A. Geometría Plana (Segmentos, Ángulos y Triángulos)',
        items: [
          stepItem(161, 'Nociones básicas, segmentos y operaciones'),
          stepItem(162, 'Ángulos: clasificación y propiedades'),
          stepItem(163, 'Ángulos entre rectas paralelas y una secante'),
          stepItem(164, 'Triángulos: propiedades fundamentales y auxiliares'),
          stepItem(165, 'Clasificación de triángulos y existencia triangular'),
          stepItem(166, 'Líneas y puntos notables (ceviana, mediana, altura, bisectriz, mediatriz)'),
          stepItem(167, 'Ángulos formados por líneas notables'),
          stepItem(168, 'Congruencia de triángulos (casos LAL, ALA, LLL)'),
          stepItem(169, 'Aplicaciones de la congruencia (teorema de la bisectriz, mediatriz y base media)'),
          stepItem(170, 'Triángulos rectángulos notables exactos y aproximados'),
        ],
      },
      {
        heading: 'B. Polígonos, Cuadriláteros y Circunferencia',
        items: [
          stepItem(171, 'Polígonos: clasificación, suma de ángulos y número de diagonales'),
          stepItem(172, 'Cuadriláteros: trapezoides y trapecios'),
          stepItem(173, 'Paralelogramos (romboide, rombo, rectángulo y cuadrado)'),
          stepItem(174, 'Circunferencia: elementos y propiedades fundamentales'),
          stepItem(175, 'Ángulos en la circunferencia (central, inscrito, semiinscrito, interior, exterior)'),
          stepItem(176, 'Cuadrilátero inscrito e inscriptible'),
          stepItem(177, 'Posiciones relativas entre dos circunferencias'),
          stepItem(178, 'Teoremas de Poncelet, Pitot y Steiner'),
        ],
      },
      {
        heading: 'C. Proporcionalidad, Semejanza y Relaciones Métricas',
        items: [
          stepItem(179, 'Teorema de Thales y corolarios'),
          stepItem(180, 'Teorema de la bisectriz interior, exterior e incentro'),
          stepItem(181, 'Teoremas de Menelao y Ceva'),
          stepItem(182, 'Semejanza de triángulos (casos y propiedades)'),
          stepItem(183, 'Relaciones métricas en el triángulo rectángulo'),
          stepItem(184, 'Relaciones métricas en triángulos oblicuángulos (Euclides, Herón, Stewart)'),
          stepItem(185, 'Relaciones métricas en la circunferencia (cuerdas, secantes y tangente)'),
          stepItem(186, 'Polígonos regulares (triángulo equilátero, cuadrado, hexágono, apotema)'),
        ],
      },
      {
        heading: 'D. Áreas y Geometría del Espacio',
        items: [
          stepItem(187, 'Áreas de regiones triangulares y relación de áreas'),
          stepItem(188, 'Áreas de regiones cuadrangulares'),
          stepItem(189, 'Áreas de regiones circulares (círculo, sector, segmento y corona)'),
          stepItem(190, 'Geometría del espacio: rectas y planos, teorema de las tres perpendiculares'),
          stepItem(191, 'Ángulo diedro y ángulo triedro'),
          stepItem(192, 'Poliedros regulares (tetraedro, hexaedro, octaedro)'),
          stepItem(193, 'Prisma recto y cilindro de revolución'),
          stepItem(194, 'Pirámide regular y cono de revolución'),
          stepItem(195, 'Esfera y teorema de Pappus-Guldin'),
        ],
      },
      {
        heading: 'E. Geometría Analítica',
        items: [
          stepItem(196, 'Sistema de coordenadas, distancia entre dos puntos y punto medio'),
          stepItem(197, 'División de un segmento en una razón dada y área de un polígono'),
          stepItem(198, 'La recta: pendiente, ecuaciones de la recta y ángulo entre rectas'),
          stepItem(199, 'Distancia de un punto a una recta y rectas paralelas/perpendiculares'),
          stepItem(200, 'Ecuación de la circunferencia (ordinaria y general)'),
          stepItem(201, 'Ecuación de la parábola'),
          stepItem(202, 'Ecuación de la elipse'),
          stepItem(203, 'Ecuación de la hipérbola'),
        ],
      },
    ],
  },
  {
    id: 'etapa-5',
    stageLabel: 'Etapa 5',
    name: 'Física',
    range: 'Pasos 204 – 233',
    emoji: '⚡',
    sections: [
      {
        heading: 'A. Herramientas y Cinemática',
        items: [
          stepItem(204, 'Magnitudes físicas, Sistema Internacional y análisis dimensional'),
          stepItem(205, 'Vectores: descomposición rectangular, método del polígono y producto escalar/vectorial'),
          stepItem(206, 'Cinemática: elementos del movimiento, velocidad media e instantánea'),
          stepItem(207, 'Movimiento Rectilíneo Uniforme (MRU)'),
          stepItem(208, 'Movimiento Rectilíneo Uniformemente Variado (MRUV)'),
          stepItem(209, 'Gráficas del movimiento (x-t, v-t, a-t)'),
          stepItem(210, 'Movimiento Vertical de Caída Libre (MVCL)'),
          stepItem(211, 'Movimiento parabólico de caída libre'),
          stepItem(212, 'Movimiento circunferencial (MCU y MCUV)'),
        ],
      },
      {
        heading: 'B. Estática, Dinámica y Energía',
        items: [
          stepItem(213, 'Estática I: Primera y Tercera Ley de Newton, Diagrama de Cuerpo Libre (DCL)'),
          stepItem(214, 'Fuerzas internas, fuerza elástica (Ley de Hooke) y fuerza de rozamiento'),
          stepItem(215, 'Estática II: Segunda condición de equilibrio (momento o torque de una fuerza)'),
          stepItem(216, 'Dinámica lineal (F = m · a) y sistemas de bloques'),
          stepItem(217, 'Dinámica circunferencial (fuerza centrípeta)'),
          stepItem(218, 'Trabajo mecánico y potencia mecánica'),
          stepItem(219, 'Energía cinética, potencial gravitatoria y potencial elástica'),
          stepItem(220, 'Conservación de la energía mecánica y teorema del trabajo-energía'),
          stepItem(221, 'Impulso, cantidad de movimiento y choques (elásticos e inelásticos)'),
          stepItem(222, 'Gravitación universal y Leyes de Kepler'),
          stepItem(223, 'Movimiento Armónico Simple (MAS) y péndulo simple'),
        ],
      },
      {
        heading: 'C. Fluidos, Termodinámica y Electromagnetismo',
        items: [
          stepItem(224, 'Hidrostática: densidad, presión, principio de Pascal y principio de Arquímedes'),
          stepItem(225, 'Temperatura, escalas termométricas y dilatación térmica'),
          stepItem(226, 'Calorimetría, calor sensible, calor latente y cambios de fase'),
          stepItem(227, 'Termodinámica: gases ideales, Primera y Segunda Ley, máquinas térmicas'),
          stepItem(228, 'Electrostática: carga eléctrica, Ley de Coulomb y campo eléctrico'),
          stepItem(229, 'Potencial eléctrico, diferencia de potencial y capacitores'),
          stepItem(230, 'Electrodinámica: corriente eléctrica, Ley de Ohm y resistencia'),
          stepItem(231, 'Asociación de resistencias, Leyes de Kirchhoff y potencia eléctrica'),
          stepItem(232, 'Electromagnetismo: campo magnético, fuerza magnética y Ley de Faraday-Lenz'),
          stepItem(233, 'Ondas mecánicas, sonido, óptica geométrica (reflexión/refracción) y física moderna básica'),
        ],
      },
    ],
  },
  {
    id: 'etapa-6',
    stageLabel: 'Etapa 6',
    name: 'Química',
    range: 'Pasos 234 – 254',
    emoji: '🧪',
    sections: [
      {
        heading: 'A. Estructura de la Materia y Tabla Periódica',
        items: [
          stepItem(234, 'Materia: clasificación, propiedades físicas/químicas y estados de agregación'),
          stepItem(235, 'Estructura atómica: núclidos, isótopos, isóbaros, isótonos e iones'),
          stepItem(236, 'Números cuánticos y orbitales atómicos'),
          stepItem(237, 'Configuración electrónica (principio de Aufbau, Hund y Pauli)'),
          stepItem(238, 'Tabla Periódica Moderna: ubicación por periodo y grupo'),
          stepItem(239, 'Propiedades periódicas (radio atómico, electronegatividad, energía de ionización)'),
        ],
      },
      {
        heading: 'B. Enlaces, Nomenclatura y Cálculos Químicos',
        items: [
          stepItem(240, 'Enlace químico: regla del octeto, estructuras de Lewis y enlace iónico'),
          stepItem(241, 'Enlace covalente (polar, apolar, coordinado, sigma y pi) y enlace metálico'),
          stepItem(242, 'Fuerzas intermoleculares y geometría molecular (hibridación)'),
          stepItem(243, 'Estados de oxidación y nomenclatura de óxidos e hidróxidos'),
          stepItem(244, 'Ácidos oxácidos, hidrácidos y sales (oxisales y haloideas)'),
          stepItem(245, 'Unidades químicas de masa (mol, número de Avogadro, masa molar)'),
          stepItem(246, 'Estado gaseoso: ecuación universal de los gases ideales y mezcla de gases'),
          stepItem(247, 'Reacciones químicas: clasificación y balanceo (tanteo, redox e ion-electrón)'),
          stepItem(248, 'Estequiometría: leyes ponderales, reactivo limitante, pureza y rendimiento'),
        ],
      },
      {
        heading: 'C. Soluciones, Equilibrio y Química Orgánica',
        items: [
          stepItem(249, 'Soluciones: unidades de concentración física y química (Molaridad, Normalidad)'),
          stepItem(250, 'Cinética química y equilibrio químico (Kc y Kp, principio de Le Chatelier)'),
          stepItem(251, 'Ácidos y bases (Arrhenius, Brønsted-Lowry, escala de pH)'),
          stepItem(252, 'Electroquímica: celdas galvánicas y electrólisis (Leyes de Faraday)'),
          stepItem(253, 'Química orgánica: propiedades del carbono, alcanos, alquenos y alquinos'),
          stepItem(254, 'Hidrocarburos cíclicos, aromáticos (benceno) y funciones oxigenadas (alcoholes, aldehídos, cetonas, ácidos carboxílicos, ésteres)'),
        ],
      },
    ],
  },
  {
    id: 'etapa-7',
    stageLabel: 'Etapa 7',
    name: 'Biología',
    range: 'Pasos 255 – 267',
    emoji: '🧬',
    sections: [
      {
        items: [
          stepItem(255, 'Método científico y características de los seres vivos'),
          stepItem(256, 'Bioelementos y biomoléculas inorgánicas (agua, sales minerales, gases)'),
          stepItem(257, 'Glúcidos y lípidos'),
          stepItem(258, 'Proteínas, enzimas y ácidos nucleicos (ADN y ARN)'),
          stepItem(259, 'Citología: célula procariota y eucariota, membrana celular y transporte'),
          stepItem(260, 'Citoplasma, organelos celulares y núcleo'),
          stepItem(261, 'Metabolismo energético: fotosíntesis (fase luminosa y oscura)'),
          stepItem(262, 'Respiración celular (glucólisis, ciclo de Krebs y cadena respiratoria)'),
          stepItem(263, 'Ciclo celular: interfase, mitosis y meiosis'),
          stepItem(264, 'Genética mendeliana y genética post-mendeliana (herencia ligada al sexo)'),
          stepItem(265, 'Evolución, origen de la vida y taxonomía (5 reinos)'),
          stepItem(266, 'Anatomía y fisiología humana básica (digestivo, circulatorio, respiratorio, nervioso)'),
          stepItem(267, 'Ecología: ecosistemas, flujo de energía, ciclos biogeoquímicos y contaminación'),
        ],
      },
    ],
  },
  {
    id: 'etapa-8',
    stageLabel: 'Etapa 8',
    name: 'Razonamiento Matemático',
    range: 'Pasos 268 – 279',
    emoji: '🧩',
    sections: [
      {
        items: [
          stepItem(268, 'Razonamiento inductivo y deductivo'),
          stepItem(269, 'Sucesiones numéricas, literales y gráficas'),
          stepItem(270, 'Series notables y sumatorias'),
          stepItem(271, 'Operadores matemáticos (con tabla y sin tabla)'),
          stepItem(272, 'Planteo de ecuaciones (método del cangrejo, rombo y rectángulo)'),
          stepItem(273, 'Problemas sobre edades'),
          stepItem(274, 'Problemas sobre móviles'),
          stepItem(275, 'Cronometría (adelantos, atrasos y ángulo entre manecillas)'),
          stepItem(276, 'Fracciones y porcentajes aplicados (reducción a la unidad)'),
          stepItem(277, 'Conteo de figuras y recorrido euleriano (trazos)'),
          stepItem(278, 'Certezas, máximos y mínimos'),
          stepItem(279, 'Suficiencia de datos e interpretación de gráficos estadísticos'),
        ],
      },
    ],
  },
  {
    id: 'etapa-9',
    stageLabel: 'Etapa 9',
    name: 'Razonamiento Verbal',
    range: 'Pasos 280 – 290',
    emoji: '🧠',
    sections: [
      {
        items: [
          stepItem(280, 'Etimología grecolatina'),
          stepItem(281, 'Relaciones semánticas (sinonimia, antonimia, paronimia, homonimia)'),
          stepItem(282, 'Precisión léxica en contexto'),
          stepItem(283, 'Series verbales y término excluido'),
          stepItem(284, 'Analogías'),
          stepItem(285, 'Conectores lógicos'),
          stepItem(286, 'Oraciones incompletas'),
          stepItem(287, 'Información eliminada'),
          stepItem(288, 'Plan de redacción e inclusión de enunciados'),
          stepItem(289, 'Comprensión de lectura: jerarquía textual (tema, idea principal, título)'),
          stepItem(290, 'Comprensión de lectura: inferencias, extrapolación e incompatibilidad'),
        ],
      },
    ],
  },
  {
    id: 'etapa-10',
    stageLabel: 'Etapa 10',
    name: 'Lenguaje y Competencia Lingüística',
    range: 'Pasos 291 – 307',
    emoji: '📖',
    sections: [
      {
        items: [
          stepItem(291, 'La comunicación humana y funciones del lenguaje'),
          stepItem(292, 'Planos del lenguaje, dialecto y sociolecto'),
          stepItem(293, 'Fonología, fonética y la sílaba'),
          stepItem(294, 'Concurrencia vocálica: diptongo, triptongo y hiato'),
          stepItem(295, 'Acentuación general (agudas, graves, esdrújulas y sobresdrújulas)'),
          stepItem(296, 'Tildación especial: diacrítica, enfática y robúrica'),
          stepItem(297, 'Uso de grafías (B/V, C/S/Z, G/J, H, LL/Y, R/RR)'),
          stepItem(298, 'Uso de mayúsculas y minúsculas'),
          stepItem(299, 'Signos de puntuación (coma, punto y coma, dos puntos, comillas, paréntesis)'),
          stepItem(300, 'Morfología: raíz, afijos y procesos de formación de palabras'),
          stepItem(301, 'El sustantivo y el adjetivo'),
          stepItem(302, 'Los determinantes y los pronombres'),
          stepItem(303, 'El verbo: accidentes gramaticales, verboides y clasificación'),
          stepItem(304, 'El adverbio, la preposición y la conjunción'),
          stepItem(305, 'Sintaxis: la oración simple (sujeto y predicado)'),
          stepItem(306, 'La oración compuesta coordinada y subordinada'),
          stepItem(307, 'Concordancia nominal, verbal y vicios del lenguaje (dequeísmo, queísmo, barbarismos)'),
        ],
      },
    ],
  },
  {
    id: 'etapa-11',
    stageLabel: 'Etapa 11',
    name: 'Literatura',
    range: 'Pasos 308 – 320',
    emoji: '📚',
    sections: [
      {
        items: [
          stepItem(308, 'Teoría literaria: géneros y especies literarias'),
          stepItem(309, 'Figuras literarias'),
          stepItem(310, 'Literatura universal: Clasicismo griego (La Ilíada, La Odisea, Edipo Rey)'),
          stepItem(311, 'Literatura medieval y Renacimiento (Divina Comedia, Romeo y Julieta)'),
          stepItem(312, 'Literatura moderna y contemporánea (Romanticismo, Realismo, Vanguardismo)'),
          stepItem(313, 'Literatura española: Edad Media y Siglo de Oro (El Quijote, La vida es sueño)'),
          stepItem(314, 'Literatura española: Romanticismo (Bécquer) y Generación del 98 y 27'),
          stepItem(315, 'Literatura hispanoamericana: Modernismo (Rubén Darío) y Vanguardismo (Neruda)'),
          stepItem(316, 'Nueva narrativa hispanoamericana y el Boom (García Márquez, Rulfo, Borges)'),
          stepItem(317, 'Literatura peruana: Prehispánica y Colonial (Inca Garcilaso de la Vega)'),
          stepItem(318, 'Literatura peruana: Costumbrismo, Romanticismo (Palma) y Realismo (González Prada)'),
          stepItem(319, 'Literatura peruana: Modernismo, Posmodernismo (Valdelomar) y Vanguardismo (Vallejo)'),
          stepItem(320, 'Literatura peruana: Indigenismo (Alegría, Arguedas) y Generación del 50 (Ribeyro, Vargas Llosa)'),
        ],
      },
    ],
  },
  {
    id: 'etapa-12',
    stageLabel: 'Etapa 12',
    name: 'Geografía',
    range: 'Pasos 321 – 332',
    emoji: '🌎',
    sections: [
      {
        items: [
          stepItem(321, 'Ciencia geográfica, principios geográficos y líneas imaginarias'),
          stepItem(322, 'Cartografía: proyecciones, mapas, curvas de nivel y escalas'),
          stepItem(323, 'Geósfera, tectónica de placas y geodinámica interna/externa'),
          stepItem(324, 'Relieve peruano: geomorfología submarina y de la Costa'),
          stepItem(325, 'Geomorfología de la Sierra y de la Selva'),
          stepItem(326, 'Atmósfera, elementos/factores del clima y climas del Perú'),
          stepItem(327, 'Fenómeno El Niño, La Niña y cambio climático'),
          stepItem(328, 'Hidrografía del Perú: vertiente del Pacífico, Amazonas y hoya del Titicaca'),
          stepItem(329, 'El mar peruano y las corrientes marinas'),
          stepItem(330, 'Las 8 regiones naturales (Pulgar Vidal) y las 11 ecorregiones (Brack)'),
          stepItem(331, 'Áreas Naturales Protegidas (ANP) y recursos naturales'),
          stepItem(332, 'Demografía peruana, migraciones y actividades económicas (extractivas, productivas, transformativas)'),
        ],
      },
    ],
  },
  {
    id: 'etapa-13',
    stageLabel: 'Etapa 13',
    name: 'Historia Universal',
    range: 'Pasos 333 – 350',
    emoji: '🏛️',
    sections: [
      {
        items: [
          stepItem(333, 'Teoría de la historia, periodización y proceso de hominización'),
          stepItem(334, 'Prehistoria: Paleolítico, Mesolítico, Neolítico y Edad de los Metales'),
          stepItem(335, 'Civilizaciones del Cercano Oriente: Mesopotamia y Egipto'),
          stepItem(336, 'Civilizaciones del Lejano Oriente: India y China'),
          stepItem(337, 'Grecia antigua: Atenas, Esparta, Guerras Médicas y Siglo de Pericles'),
          stepItem(338, 'Roma antigua: Monarquía, República, expansión e Imperio Romano'),
          stepItem(339, 'Edad Media: invasiones bárbaras, Imperio Carolingio e Imperio Bizantino'),
          stepItem(340, 'El Islam, el Feudalismo y las Cruzadas'),
          stepItem(341, 'Baja Edad Media, crisis del siglo XIV, Humanismo y Renacimiento'),
          stepItem(342, 'Grandes descubrimientos geográficos y Reforma Protestante'),
          stepItem(343, 'Monarquías absolutas, Ilustración e Independencia de las Trece Colonias'),
          stepItem(344, 'Revolución Francesa y Era Napoleónica'),
          stepItem(345, 'Primera y Segunda Revolución Industrial'),
          stepItem(346, 'Imperialismo colonial y Primera Guerra Mundial'),
          stepItem(347, 'Revolución Rusa, Crack del 29 y ascenso de los totalitarismos'),
          stepItem(348, 'Segunda Guerra Mundial'),
          stepItem(349, 'La Guerra Fría, descolonización y Revolución China'),
          stepItem(350, 'Caída del bloque socialista, globalización y mundo contemporáneo'),
        ],
      },
    ],
  },
];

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

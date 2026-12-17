import { getTemarioStepByNumber } from './temarioSchedule';
export interface VisualDiagram {
  title: string;
  steps: { left: string; arrow: string; right: string; note: string }[];
}

export function cleanScienceFormula(text: string): string {
  return text
    .replace(/Conoce las sumas notables: 1\+2\+\.\.\.\+n = n\(n\+1\)\/2; pares = n\(n\+1\); impares = n²\./gi,
      'Suma listas seguidas formando parejas entre los extremos: · Seguidos (1+2+3+4): (último × siguiente) ÷ 2 = (4 × 5) ÷ 2 = 10 · Pares (2+4+6+8): cantidad × siguiente = 4 × 5 = 20 · Impares (1+3+5+7): cantidad × cantidad = 4 × 4 = 16.')
    .replace(/\(a\s*\+\s*b\)²\s*=\s*a²\s*\+\s*2ab\s*\+\s*b²/gi, '(Primero + Segundo)² = (Primero)² + 2×(Primero)×(Segundo) + (Segundo)² → Ej: (10 + 2)² = 100 + 40 + 4 = 144')
    .replace(/\(a\s*-\s*b\)²\s*=\s*a²\s*-\s*2ab\s*\+\s*b²/gi, '(Primero − Segundo)² = (Primero)² − 2×(Primero)×(Segundo) + (Segundo)² → Ej: (10 − 2)² = 100 − 40 + 4 = 64')
    .replace(/a²\s*-\s*b²\s*=\s*\(a\s*\+\s*b\)\(a\s*-\s*b\)/gi, 'Diferencia de cuadrados: resta de dos cuadrados = (Suma) × (Resta) → Ej: 25 − 9 = (5 + 3)(5 − 3) = 8 × 2 = 16')
    .replace(/\bd\s*=\s*v\s*[·×]\s*t\b/gi, 'Distancia = Velocidad × Tiempo (Ej: a 60 km/h por 2 horas = 120 km)')
    .replace(/\bF\s*=\s*m\s*[·×]\s*a\b/gi, 'Fuerza = Masa × Aceleración (a mayor masa, necesitas más fuerza para empujarlo)')
    .replace(/\bV\s*=\s*I\s*[·×]\s*R\b/gi, 'Voltaje = Corriente × Resistencia (como presión de agua × caudal × estrechez del tubo)')
    .replace(/\bP\s*[·×]?\s*V\s*=\s*n\s*[·×]?\s*R\s*[·×]?\s*T\b/gi, 'Presión × Volumen = Moles × Constante × Temperatura (si calientas un gas cerrado, sube su presión)');
}

export function getVisualDiagramForStep(step: number): VisualDiagram | null { const info = getTemarioStepByNumber(step); const stageName = info?.stageName ?? ''; const title = info?.title ?? '';
  if (step > 279) return null; // Solo Matemática, Física y Química

  if (step === 35) {
    return {
      title: '🎨 Esquema visual: Números terminados en 5 al cuadrado',
      steps: [
        { left: '25²', arrow: '→', right: '(2 × 3) | 25', note: '= 625 (2 por el que le sigue, y pegas 25)' },
        { left: '35²', arrow: '→', right: '(3 × 4) | 25', note: '= 1225 (3 por el que le sigue, y pegas 25)' },
        { left: '75²', arrow: '→', right: '(7 × 8) | 25', note: '= 5625 (7 por el que le sigue, y pegas 25)' },
      ],
    };
  }

  if (step === 157 || step === 270 || title.toLowerCase().includes('suma')) {
    return {
      title: '🎨 Esquema visual: Emparejar extremos para sumar rápido',
      steps: [
        { left: '1 + 2 + 3 + 4 + 5 + 6', arrow: '→', right: '(1+6) + (2+5) + (3+4)', note: '3 parejas de 7 = 21' },
        { left: '2 + 4 + 6 + 8 (4 pares)', arrow: '→', right: '4 × 5', note: '= 20 (cantidad × siguiente)' },
        { left: '1 + 3 + 5 + 7 (4 impares)', arrow: '→', right: '4 × 4', note: '= 16 (cantidad × sí misma)' },
      ],
    };
  }

  if (stageName.includes('Álgebra') || title.toLowerCase().includes('ecuaci')) {
    return {
      title: '⚖️ Esquema visual: La ecuación es una balanza en equilibrio',
      steps: [
        { left: '2x + 4 = 14', arrow: '→', right: 'Quita 4 a ambos lados', note: '2x = 10' },
        { left: '2x = 10', arrow: '→', right: 'Divide entre 2 ambos lados', note: 'x = 5' },
        { left: 'Comprobación', arrow: '→', right: '2(5) + 4 = 14', note: '✔ La balanza queda igual' },
      ],
    };
  }

  if (stageName.includes('Geometría') || stageName.includes('Trigonometría')) {
    return {
      title: '📐 Esquema visual: Cómo mirar cualquier figura',
      steps: [
        { left: '1. Dibuja y marca', arrow: '→', right: 'Lados iguales y ángulos rectos (90°)', note: 'Nunca resuelvas solo mirando el texto' },
        { left: '2. Traza una altura', arrow: '→', right: 'Parte la figura en triángulos rectángulos', note: 'Ahí aplicas Pitágoras o triángulos notables' },
      ],
    };
  }

  if (stageName.includes('Física')) {
    return {
      title: '⚡ Esquema visual: Método de 3 pasos en Física',
      steps: [
        { left: '1. Dibuja la escena', arrow: '→', right: 'Flechas de movimiento o fuerzas', note: 'Hacia dónde va y qué lo empuja' },
        { left: '2. Mira las unidades', arrow: '→', right: 'm (distancia), s (tiempo), kg (masa), N (fuerza)', note: 'Las unidades te dicen qué fórmula usar' },
        { left: '3. Reemplaza con calma', arrow: '→', right: 'Opera números primero y pon la unidad al final', note: 'Ej: 10 m ÷ 2 s = 5 m/s' },
      ],
    };
  }

  if (stageName.includes('Química')) {
    return {
      title: '🧪 Esquema visual: Cómo leer Química sin memorizar',
      steps: [
        { left: 'Átomo neutro', arrow: '→', right: 'Protones (+) = Electrones (−)', note: 'Si pierde electrones queda (+); si gana queda (−)' },
        { left: 'Reacción química', arrow: '→', right: 'Reactantes (antes) → Productos (después)', note: 'La misma cantidad de átomos entra y sale' },
      ],
    };
  }

  return {
    title: '🧠 Esquema visual: Cómo resolver este tema paso a paso',
    steps: [
      { left: '1. Identifica datos', arrow: '→', right: '¿Qué números te dan y qué te piden?', note: 'Subraya la pregunta final' },
      { left: '2. Prueba con números pequeños', arrow: '→', right: 'Haz un ejemplo mental fácil primero', note: 'Luego aplica exactamente el mismo paso al ejercicio' },
    ],
  };
}


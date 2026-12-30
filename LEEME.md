# 📅 Horario Semanal Oficial — Guía Rápida

Carpeta oficial del **Horario Interactivo, Temario, Exámenes (nota mínima 18–20) y Escudo de 10 Capas**.

## 📂 Qué hay dentro de esta carpeta (Explicado fácil)
- **`src/utils/scheduleData.ts`** → Todas las horas, días, materias, descansos y tus 4 tareas de limpieza de Lunes a Domingo. *(No borrar columnas: siempre deben quedar 7 días por fila).*
- **`src/components/ScheduleGrid.tsx`** → Dibuja la tabla semanal en computadora y celular, uniendo bloques largos.
- **`src/components/BlockInfoModal.tsx`** → Cartel que se abre al tocar cualquier bloque (día, hora AM/PM, tareas y registro en Notas).
- **`src/utils/focusCoach.ts`** → Barra superior que te avisa 15 minutos antes de entrar al siguiente bloque.
- **`src/components/SafeBoundary.tsx`** → Escudo de 10 capas contra pantallas vacías, errores de código o datos dañados.
- **`src/components/TopicStudioModal.tsx`** → Aula de estudio, minijuegos, práctica cronometrada y exámenes (nota 18–20).
- **`scripts/verificar.ps1`** → Revisa en 1 segundo que no haya errores de código.
- **`scripts/publicar.ps1`** → Compila y sube los cambios a GitHub Pages.

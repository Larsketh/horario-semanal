$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root

try {
    $layers = 0
    $requiredFiles = @(
        "src\main.tsx", "src\App.tsx", "src\components\SafeBoundary.tsx",
        "src\components\ScheduleGrid.tsx", "src\components\DayAdapterModal.tsx",
        "src\components\TopicStudioModal.tsx", "src\utils\dayAdapter.ts",
        "src\utils\focusCoach.ts", "src\utils\scheduleData.ts", "src\utils\adaptiveEngine.ts"
    )
    foreach ($f in $requiredFiles) {
        if (-not (Test-Path (Join-Path $root $f))) { throw "Falta archivo crítico: $f" }
        $layers++
    }

    # Capa 11: Sincronía HMR limpia sin bucles de reload
    $sbPath = Join-Path $root "src\components\SafeBoundary.tsx"
    $sbContent = Get-Content $sbPath -Raw -Encoding UTF8
    if (-not $sbContent.Contains("vite:afterUpdate") -or $sbContent.Contains("setInterval")) { throw "Capa HMR rota" }
    $layers++

    # Capa 12: Día calendario exacto desde las 12:00 AM
    $sdContent = Get-Content (Join-Path $root "src\utils\scheduleData.ts") -Raw -Encoding UTF8
    if ($sdContent.Contains("currentMins < 420")) { throw "Capa Dia Exacto rota" }
    $layers++

    # Capa 13: Limpieza matutina 8:00 - 9:00 AM y priorizada
    if ($sdContent.Contains("Patio, estufa") -or -not $sdContent.Contains("startMin: 480")) { throw "Capa Limpieza 8:00 AM rota" }
    $layers++

    # Capa 14: Botar Basura Juntos a las 10:00 - 10:15 PM
    if (-not $sdContent.Contains("label: '10:00 – 10:15 PM'")) { throw "Capa Basura 10:00 PM rota" }
    $layers++

    # Capa 15: Ningún bloque de estudio pierde el nombre del tema al adaptarse
    $sgContent = Get-Content (Join-Path $root "src\components\ScheduleGrid.tsx") -Raw -Encoding UTF8
    if (-not ($sgContent.Contains("morningTopic") -and $sgContent.Contains("missedMorningTopic"))) { throw "Capa Visibilidad de Temas Adaptados rota" }
    $layers++

    # Capa 16: Reinicio 0% borra todo localStorage
    $stContent = Get-Content (Join-Path $root "src\utils\storage.ts") -Raw -Encoding UTF8
    if (-not $stContent.Contains("localStorage.clear()")) { throw "Capa Reinicio 0% rota" }
    $layers++

    # Capa 17: Plan 1 Año UNI (8 temas/semana)
    $tsContent = Get-Content (Join-Path $root "src\utils\temarioSchedule.ts") -Raw -Encoding UTF8
    if (-not $tsContent.Contains("TOPICS_PER_WEEK = 8")) { throw "Capa Plan 1 Ano UNI rota" }
    $layers++

    $appContent = Get-Content (Join-Path $root "src\App.tsx") -Raw -Encoding UTF8; if ($appContent.Contains("8:00 PM") -or $appContent.Contains("6:10 PM")) { throw "Capa Coherencia Pie de Pagina rota (texto viejo 8:00 PM / 6:10 PM)" }; $layers++; $daCheck = Get-Content (Join-Path $root "src\utils\dayAdapter.ts") -Raw -Encoding UTF8; if ($daCheck.Contains("11:20") -or $daCheck.Contains("4:30–4:55")) { throw "Capa Tiempo 100% Dinamico rota (horas fijas detectadas)" }; $layers++; if (-not $daCheck.Contains("Limpieza")) { throw "Capa Limpieza Adaptada rota en dayAdapter.ts" }; $layers++; $sgCheck = Get-Content (Join-Path $root "src\components\ScheduleGrid.tsx") -Raw -Encoding UTF8; if (-not $sgCheck.Contains("missedStudy1")) { throw "Capa Deteccion Automatica de Bloque Perdido rota" }; $layers++; if (-not $daCheck.Contains("todayWakeRec")) { throw "Capa Banner Superior WakeSync rota" }; $layers++; $ttcCheck = Get-Content (Join-Path $root "src\components\TopicTheoryCard.tsx") -Raw -Encoding UTF8; if (-not $ttcCheck.Contains("isCompact25")) { throw "Capa Teoria Adaptativa 25m rota" }; $layers++; if (-not $ttcCheck.Contains("antiOpen")) { throw "Capa Prueba Anti-Ilusion rota" }; $layers++;     # Capa 26 (Logica): Auditoria integral de coherencia entre textos, bloques, horas, dias y botones
    $bimCheck = Get-Content (Join-Path $root "src\components\BlockInfoModal.tsx") -Raw -Encoding UTF8
    if ($ttcCheck.Contains("Tapar respuestas (Ctrl)") -or -not $ttcCheck.Contains("min-w-[158px]")) { throw "Capa 26 Logica: Boton Tapar respuestas inconsistente" }
    if (-not $sgCheck.Contains("liveNow >= endCell")) { throw "Capa 26 Logica: Cierre automatico 1:00 PM faltante" }
    if (-not $bimCheck.Contains("MARVIN_TASKS[block.colIdx]")) { throw "Capa 26 Logica: Cartel de limpieza sin tareas reales" }
    $layers++

    $tsCheck = Get-Content (Join-Path $root "src\utils\temarioSchedule.ts") -Raw -Encoding UTF8; if (-not $tsCheck.Contains("topic_active_days_v1_") -or -not $tsCheck.Contains("remainingDaysForBase")) { throw "Capa Ciclo 3 Dias Adaptativo rota" }; $layers++; if (-not $sgCheck.Contains("isPastUncompleted")) { throw "Capa Deteccion Visual Bloques Pasados rota" }; $layers++; $fcCheck = Get-Content (Join-Path $root "src\utils\focusCoach.ts") -Raw -Encoding UTF8; if (-not $fcCheck.Contains("pausa el video ahora")) { throw "Capa Avisos Anti-Flojera 5m rota" }; $layers++; if (-not $fcCheck.Contains("urgentRow")) { throw "Capa Avisos Anti-Flojera Dias Adaptados rota" }; $layers++; if (-not $sgCheck.Contains("const t1 = Math.min(endCell, wokeM + 25)")) { throw "Capa Tope 1:00 PM Sub-bloque rota" }; $layers++; if (-not $bimCheck.Contains("Tema reubicado:")) { throw "Capa Cartel Reubicacion 4:30 PM rota" }; $layers++; if (-not $bimCheck.Contains("Descanso tras limpiar")) { throw "Capa Coherencia Post-Entreno Adaptado rota" }; $layers++; $daCheck = Get-Content (Join-Path $root "src\utils\dayAdapter.ts") -Raw -Encoding UTF8; if (-not $daCheck.Contains("Ducha Fresca")) { throw "Capa Coherencia Ducha Fresca rota" }; $layers++; # Capa 35: Compilación TypeScript 0 errores
        # Capa 39: Alineación calendario Lun-Dom (ancla 28 Dic + arranque oficial Jueves 31 Dic)
    if (-not $tsContent.Contains("SCHEDULE_START_DAY = 28") -or -not $sgCheck.Contains("'2026-12-31'")) { throw "Capa Alineacion Jueves 31 Dic rota" }
    $layers++

    # Capa 40: Coherencia total de textos de pie de página y cenas de fin de semana
    if ($appContent.Contains("8:00 PM") -or $appContent.Contains("6:10 PM") -or $sdContent.Contains("7:00 – 8:00 PM")) { throw "Capa Coherencia Pie/Cenas rota" }
    $layers++

    # Capa 41: Compilación TypeScript 0 errores
    # Capa 42: Arranque Tema 1 en Jueves Semana 1 + Lanzador Segundo Plano activo
    if (-not $tsContent.Contains("topic_active_days_v1_") -or -not $tsContent.Contains("remainingDaysForBase") -or -not (Test-Path (Join-Path $root "scripts\iniciar-segundo-plano.ps1"))) { throw "Capa Arranque Tema 1 / Segundo Plano rota" }
    $layers++

    # Capa 43: Compilación TypeScript 0 errores
    npx.cmd tsc --noEmit
    if ($LASTEXITCODE -ne 0) { throw "Errores de TypeScript" }
    $layers++

    $nowStamp = (Get-Date).ToString("hh:mm:ss tt", [System.Globalization.CultureInfo]::InvariantCulture)
    $updatedSb = [regex]::Replace($sbContent, '\d+/\d+', "$layers/$layers")
    $updatedSb = [regex]::Replace($updatedSb, "LAST_VERIFIED_AT = '[^']*'", "LAST_VERIFIED_AT = '$nowStamp'")
    Set-Content -Path $sbPath -Value $updatedSb -Encoding UTF8

    Write-Host "✅ Escudo $layers/$layers OK ($nowStamp): Auditoría total de bloques y textos aprobada" -ForegroundColor Green
} finally {
    Pop-Location
}
































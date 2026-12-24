---
name: cartoon-short-studio
description: >-
  Prepara, verifica y opera el estudio de cortos animados de historias en 2D sobre 3D con
  Remotion + Three.js + React Three Fiber (cartoon-short-kit) junto con sus seis repositorios
  de skills complementarias (claude-animated-shorts, threejs-skills, watch, rea-video,
  cinematic-skills y webapp-testing). Úsala siempre que el usuario pida configurar,
  generar la estructura, clonar, verificar o producir un corto animado de 2D sobre 3D
  con el espacio de trabajo del estudio cartoon-short-kit.
---

# Cartoon Short Studio (2D sobre 3D con Remotion + Three.js + R3F)

Preparación completa del espacio de trabajo y guía de producción para hacer cortos animados verticales de 55 a 70 s (`1080x1920`, exportación 2K `1440x2560`) con personajes 2D dentro de un mundo 3D, usando `cartoon-short-kit` (derivado de `claude-animated-shorts`) y cinco skills complementarias de referencia y control de calidad.

## Instalar esta skill

Extrae `cartoon-short-studio/` en una de estas dos carpetas:
- Carpeta global de skills: `~/.agents/skills/cartoon-short-studio/` (o `~/.gemini/config/skills/cartoon-short-studio/`)
- Carpeta de skills de un proyecto: `<proyecto>/.agents/skills/cartoon-short-studio/`

---

## Regla de personajes (obligatoria)

- Los personajes son SIEMPRE los muñecos propios del estudio, dibujados por código a partir de `src/videos/bridge/cast.ts`: se animan por piezas, caminan y gesticulan.
- **No generes imágenes** (ni PNG, recortes o carteles hechos con un generador de imágenes) para representar personajes, aunque el usuario pida el modo híbrido.
- El vestuario, los colores, los accesorios y las expresiones de cada historia se hacen modificando `cast.ts`.
- Antes del render completo, comprueba en fotogramas seguidos que las piernas se mueven cuando un personaje camina.

---

## 1. Preparar un espacio de trabajo

Ejecuta [scaffold_workspace.ps1](./scripts/scaffold_workspace.ps1) con el directorio de trabajo que quieras (reemplaza `<skill-dir>` por el directorio que contiene este `SKILL.md`):

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\scaffold_workspace.ps1" -TargetDir "C:\path\to\cartoon-short-studio"
```

> **Corrección para Windows PowerShell 5.1 (a pedido del usuario, 09/12/2026):** `scaffold_workspace.ps1` incluye dos arreglos que el original no traía: escribe los archivos en UTF-8 sin BOM (con BOM `npm install` fallaba) y normaliza los saltos de línea de `Bridge.tsx` antes de aplicar su corrección de TypeScript (en Windows `git` los clona con CRLF y la corrección no se aplicaba). Probado en Windows PowerShell 5.1: `scaffold_workspace.ps1`, `npm install`, `typecheck` y `verify_studio.ps1` terminan sin errores.

Lo que crea:
1. `<TargetDir>\skills\` con los 6 repositorios complementarios:
   - `claude-animated-shorts` (`mromidev/claude-animated-shorts`)
   - `threejs-skills` (`CloudAI-X/threejs-skills`)
   - `watch` (`bradautomates/claude-video` → `skills/watch`)
   - `rea-video` (`JuneYaooo/rea-video`)
   - `cinematic-skills` (`AustinZ21/cinematic-skills`)
   - `webapp-testing` (`anthropics/skills` → `skills/webapp-testing`)
2. `<TargetDir>\cartoon-short-kit\` con la estructura base y las dependencias compatibles fijadas (ver [dependencies.md](./references/dependencies.md)), `src/index.ts`, `src/Root.tsx`, `remotion.config.ts`, `src/videos/bridge/`, `scripts/`, `audio/` y `public/bridge/kenney/`.
3. Aplica automáticamente las correcciones de compatibilidad ya verificadas:
   - Corrección de TypeScript estricto para el arreglo de hijos de `<EffectComposer>` en `src/videos/bridge/Bridge.tsx`
   - Resolución dinámica de `ROOT` en `scripts/bridge_merge.py`
   - Creación automática de las carpetas de salida y alternativa de Chrome en `scripts/bridge-stills.mjs` y `scripts/bridge_shots.py`

Después instala las dependencias de Node.js y de Python:

```powershell
npm --prefix "<TargetDir>\cartoon-short-kit" install
python -m pip install -r "<TargetDir>\cartoon-short-kit\requirements.txt"
```

---

## 2. Verificar el estudio

Ejecuta [verify_studio.ps1](./scripts/verify_studio.ps1) para validar toda la cadena de herramientas:

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\verify_studio.ps1" -KitDir "<TargetDir>\cartoon-short-kit"
```

Lo que comprueba:
1. `npm run typecheck` (`tsc --noEmit`): cero errores de TypeScript.
2. Las librerías de Python (`numpy`, `scipy`, `PIL`, `cv2`, `playwright`, `yt_dlp`) y la importación de los módulos de audio (`dsp`, `instruments`, `timeline`, `sfx_gen`, `sfx`, `music`).
3. `python scripts/bridge_shots.py`: genera `out/bridge/shots.json`.
4. `npm run stills`: renderiza fotogramas de prueba en JPEG con WebGL/ANGLE a media escala (`out/bridge/still_100.jpg`, `still_400.jpg`, `still_1200.jpg`).
5. `python scripts/sbs_sheet.py`: une una hoja de contactos para revisión (`out/bridge/test_sheet.jpg`).

> **Nota:** `git clone`, `npm install`, `pip install` y los renders de fotogramas con Chrome sin interfaz necesitan acceso a la red o a DevTools local si se ejecutan dentro de un entorno aislado con restricciones.

---

## 3. Empezar un corto nuevo

Consulta [skills-map.md](./references/skills-map.md) para combinar las seis skills a lo largo del proceso:

1. **Investigar y desmontar las referencias**: usa `skills/watch` o `skills/rea-video` para inspeccionar videos de referencia, su ritmo, su audio y su lista de planos.
2. **Planificar los planos y los movimientos de cámara**: usa `skills/cinematic-skills` (`shot-director`, `still-to-film`) y `skills/claude-animated-shorts/references/STYLE_BIBLE.md`.
3. **Clonar la plantilla probada**: copia `cartoon-short-kit/src/videos/bridge/` a `src/videos/<slug>/` y registra una nueva `<Composition>` en `src/Root.tsx`.
4. **Personalizar el mundo 3D y los shaders**: usa `skills/threejs-skills` para iluminación, shaders, materiales, postprocesado y rendimiento en Three.js/R3F.
5. **Renderizar fotogramas para revisar el aspecto**:
   ```powershell
   $env:BRIDGE_COMP = "<CompId>"
   node scripts/bridge-stills.mjs out/<slug>/still_ 100,400,1200 0.5
   ```
   Opcional: define `$env:REMOTION_TMP = "D:/remotion-tmp"` (con barras normales en las cadenas de JS) cuando `public/` crezca mucho.
6. **Sintetizar el audio y hacer el render final en 2K**: adapta `audio/*.py`, renderiza con `--scale 1.3333` (`1440x2560`), une con `ffmpeg -map 0:v:0 -map 1:a:0` y ejecuta `python scripts/short_qa.py`.
7. **Verificación en navegador o interfaz**: usa `skills/webapp-testing` (Playwright) para inspeccionar las vistas previas interactivas de Remotion Studio o herramientas web propias.

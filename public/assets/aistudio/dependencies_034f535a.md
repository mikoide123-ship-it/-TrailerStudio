# Dependencias fijadas y notas de compatibilidad

Estas versiones se verificaron juntas en Windows (Node v26.13.1, npm 11.20.0, Python 3.14.7, Chrome con ANGLE WebGL):

## Node.js (`cartoon-short-kit/package.json`)

- **React 18 + Remotion 4 + R3F 8 + Postprocessing 6.37** (cero conflictos de dependencias entre paquetes, con la versión de Remotion fijada exacta):
  - `react`: `18.3.1`
  - `react-dom`: `18.3.1`
  - `remotion`: `4.0.290`
  - `@remotion/cli`: `4.0.290`
  - `@remotion/bundler`: `4.0.290`
  - `@remotion/renderer`: `4.0.290`
  - `@remotion/three`: `4.0.290`
  - `three`: `0.170.0` (`@types/three`: `^0.170.0`)
  - `@react-three/fiber`: `8.17.10`
  - `@react-three/postprocessing`: `2.16.3`
  - `postprocessing`: `6.37.3` (necesario para `ToneMappingMode.NEUTRAL` y `GradeEffect`)
  - `typescript`: `^5.7.3`

### Corrección de TypeScript necesaria (`src/videos/bridge/Bridge.tsx`)

`@react-three/postprocessing@2.16.3` tipa los hijos de `<EffectComposer>` como `JSX.Element | JSX.Element[]` y rechaza `null` con `strict: true`. Reúne los pases `<primitive>` activos en un arreglo tipado `React.ReactElement[]` antes de pasarlo a `<EffectComposer multisampling={4}>{passes}</EffectComposer>`.

## Python (`cartoon-short-kit/requirements.txt`)

- `numpy`: síntesis de audio (`audio/*.py`) y control de calidad fotograma a fotograma (`scripts/short_qa.py`)
- `scipy`: filtros, procesamiento de señal, sonoridad y efectos de sonido (`audio/dsp.py`, `instruments.py`, `sfx_gen.py`, `mix.py`)
- `Pillow`: hojas de contactos y comparaciones lado a lado (`scripts/sbs_sheet.py`, `scripts/short_qa.py`)
- `opencv-python` (`cv2`): análisis de video e inspección de fotogramas
- `playwright`: automatización del navegador de `skills/webapp-testing`
- `yt-dlp`: descargas de medios de `skills/watch`

## Programas del sistema

- `git`
- `node` / `npm`
- `python` (3.10 o superior)
- `ffmpeg` / `ffprobe`
- Google Chrome (para el renderizado por GPU con ANGLE en `scripts/bridge-stills.mjs`; si no está, usa automáticamente el navegador sin interfaz que trae Remotion)

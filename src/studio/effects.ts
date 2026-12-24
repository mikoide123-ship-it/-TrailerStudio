import {
  EffectCatalogEntry,
  EffectCategory,
  EffectInstance,
  EffectPreset,
  EffectTypeId,
  TimeControl,
  TimeRampMode,
  UploadedMediaItem,
} from './types';

export const EFFECT_CATEGORY_LABELS: Record<EffectCategory, string> = {
  neon: 'Neón eléctrico',
  espacial: 'Espacial 3D',
  impacto: 'Impacto',
  ruptura: 'Ruptura y giro',
};

export const TIME_RAMP_LABELS: Record<TimeRampMode, string> = {
  constante: 'Constante',
  slow_en_pico: 'Rampa lenta al centro',
  aceleracion: 'Aceleración progresiva',
  bullet_time: 'Bullet time (impacto)',
  ida_y_vuelta: 'Ida y vuelta (bucle)',
};

export const DEFAULT_TIME_CONTROL: TimeControl = {
  speed: 1,
  reverse: false,
  ramp: 'constante',
};

export const EFFECT_CATALOG: EffectCatalogEntry[] = [
  {
    type: 'neon_trazo',
    name: 'Trazo neón eléctrico',
    shortDesc: 'Rayos y contorno energético animado alrededor del sujeto y bordes.',
    category: 'neon',
    defaultParams: {
      intensity: 0.82,
      speed: 1.3,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.1,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'portal_energia',
    name: 'Portal de grieta neón',
    shortDesc: 'Grieta luminosa vibrante que enmarca la escena con pulsos eléctricos.',
    category: 'neon',
    defaultParams: {
      intensity: 0.78,
      speed: 1.0,
      primaryColor: '#FF007F',
      secondaryColor: '#00E5FF',
      thickness: 1.2,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'collage_2x2',
    name: 'Collage 2×2 dinámico',
    shortDesc: 'Cuadrícula viral de 4 paneles con barrido escalonado y texto central.',
    category: 'espacial',
    defaultParams: {
      intensity: 0.9,
      speed: 1.0,
      primaryColor: '#00E5FF',
      secondaryColor: '#FFFFFF',
      thickness: 0.9,
      beatSync: true,
      text: 'MIRA ESTO',
      showBubble: false,
    },
    supportsText: true,
  },
  {
    type: 'tiras_horizontales',
    name: 'Corte en 3 tiras',
    shortDesc: 'Divide la toma en 3 bandas horizontales con desplazamiento opuesto.',
    category: 'espacial',
    defaultParams: {
      intensity: 0.85,
      speed: 1.2,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: false,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'tarjetas_3d',
    name: 'Tarjetas Polaroid 3D',
    shortDesc: 'Abanico de tarjetas blancas en perspectiva con rotación cinematográfica.',
    category: 'espacial',
    defaultParams: {
      intensity: 0.88,
      speed: 1.1,
      primaryColor: '#FFFFFF',
      secondaryColor: '#00E5FF',
      thickness: 1.0,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'tunel_3d',
    name: 'Túnel galería infinita',
    shortDesc: 'Corredor 3D en fuga con filas de tarjetas avanzando hacia cámara.',
    category: 'espacial',
    defaultParams: {
      intensity: 0.95,
      speed: 1.0,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: false,
      text: 'DESCÚBRELO',
      showBubble: false,
    },
    supportsText: true,
  },
  {
    type: 'glitch_rgb',
    name: 'Glitch RGB y scanlines',
    shortDesc: 'Separación cromática, cortes digitales y líneas VHS al ritmo.',
    category: 'impacto',
    defaultParams: {
      intensity: 0.72,
      speed: 1.5,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'shake_ritmo',
    name: 'Zoom y shake al beat',
    shortDesc: 'Golpes rítmicos de acercamiento y vibración sincronizados al BPM.',
    category: 'impacto',
    defaultParams: {
      intensity: 0.75,
      speed: 1.2,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'rayos_laser',
    name: 'Rayos láser y bokeh',
    shortDesc: 'Haces de neón cruzados con barrido de luz y partículas luminosas.',
    category: 'impacto',
    defaultParams: {
      intensity: 0.78,
      speed: 1.15,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'cristal_roto',
    name: 'Cristal roto',
    shortDesc: 'Fisuras de impacto y fragmentos triangulares volando hacia cámara.',
    category: 'ruptura',
    defaultParams: {
      intensity: 0.8,
      speed: 1.0,
      primaryColor: '#D6F7FF',
      secondaryColor: '#00E5FF',
      thickness: 1.0,
      beatSync: false,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'desintegracion',
    name: 'Desintegración energética',
    shortDesc: 'Explosión radial de partículas digitales y destellos de borde.',
    category: 'ruptura',
    defaultParams: {
      intensity: 0.82,
      speed: 1.2,
      primaryColor: '#00E5FF',
      secondaryColor: '#FF007F',
      thickness: 1.1,
      beatSync: true,
      text: '',
      showBubble: false,
    },
  },
  {
    type: 'zoom_blur',
    name: 'Zoom-blur e impacto',
    shortDesc: 'Barrido cinético, título de impacto y lupa circular opcional.',
    category: 'ruptura',
    defaultParams: {
      intensity: 0.78,
      speed: 1.1,
      primaryColor: '#FFFFFF',
      secondaryColor: '#FF007F',
      thickness: 1.0,
      beatSync: true,
      text: 'SIN LÍMITES',
      showBubble: true,
    },
    supportsText: true,
    supportsBubble: true,
  },
];

export function createEffectInstance(type: EffectTypeId, scope: 'global' | 'plano'): EffectInstance {
  const entry = EFFECT_CATALOG.find((e) => e.type === type) ?? EFFECT_CATALOG[0];
  return {
    id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: entry.type,
    name: entry.name,
    category: entry.category,
    enabled: true,
    scope,
    params: { ...entry.defaultParams },
  };
}

/**
 * Evalúa el progreso efectivo (0..1) aplicando velocidad, reversa y curva de rampa.
 */
export function evaluateTimeControl(rawProgress: number, control: TimeControl): number {
  const clamped = Math.max(0, Math.min(1, rawProgress));
  let warped = clamped;

  switch (control.ramp) {
    case 'slow_en_pico': {
      // Rápido al inicio y final, cámara lenta pronunciada en el centro
      const centered = clamped - 0.5;
      warped = 0.5 + 4 * centered * centered * centered * 0.65 + centered * 0.35;
      break;
    }
    case 'aceleracion': {
      warped = Math.pow(clamped, 1.85);
      break;
    }
    case 'bullet_time': {
      // Arranca fuerte, frena casi en seco al 45% y suelta al final
      warped = clamped < 0.3
        ? (clamped / 0.3) * 0.45
        : clamped < 0.75
          ? 0.45 + ((clamped - 0.3) / 0.45) * 0.14
          : 0.59 + ((clamped - 0.75) / 0.25) * 0.41;
      break;
    }
    case 'ida_y_vuelta': {
      warped = clamped <= 0.5 ? clamped * 2 : (1 - clamped) * 2;
      break;
    }
    case 'constante':
    default: {
      warped = clamped;
      break;
    }
  }

  warped = Math.max(0, Math.min(1, warped));
  if (control.reverse) {
    warped = 1 - warped;
  }
  return warped;
}

/**
 * Calcula un tiempo continuo efectivo para una duración dada aplicando speed, ramp y reverse.
 */
export function computeEffectiveTime(rawTime: number, totalDuration: number, control: TimeControl): number {
  if (totalDuration <= 0.001) return 0;
  const speed = Math.max(0.25, Math.min(4, control.speed || 1));
  const scaled = rawTime * speed;
  const cycle = Math.floor(scaled / totalDuration);
  const rawProgress = (scaled % totalDuration) / totalDuration;
  const base = evaluateTimeControl(rawProgress, control);
  // Si el modo es ida_y_vuelta ya oscila internamente; en otro caso respeta el bucle continuo
  void cycle;
  return base * totalDuration;
}

const PRESETS_STORAGE_KEY = 'estudio_cortos_effect_presets_v1';

export function loadUserEffectPresets(): EffectPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EffectPreset[]) : [];
  } catch {
    return [];
  }
}

export function saveUserEffectPresets(presets: EffectPreset[]) {
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Ignorar si el almacenamiento local está lleno
  }
}

function getBeatPulse(time: number, bpm: number, beatSync: boolean, speed: number): number {
  const rate = beatSync ? bpm / 60 : 1.5 * speed;
  const frac = (time * rate) % 1;
  return Math.exp(-frac * 4.5);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  if (srcW <= 0 || srcH <= 0) return;
  const srcRatio = srcW / srcH;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
}

function getMediaDrawable(
  item: UploadedMediaItem | undefined,
  fallbackCanvas: HTMLCanvasElement,
): { source: CanvasImageSource; w: number; h: number } {
  if (item?.element) {
    if (item.kind === 'image') {
      const img = item.element as HTMLImageElement;
      if (img.complete && img.naturalWidth > 0) {
        return { source: img, w: img.naturalWidth, h: img.naturalHeight };
      }
    } else {
      const vid = item.element as HTMLVideoElement;
      if (vid.readyState >= 2 && vid.videoWidth > 0) {
        return { source: vid, w: vid.videoWidth, h: vid.videoHeight };
      }
    }
  }
  return { source: fallbackCanvas, w: fallbackCanvas.width, h: fallbackCanvas.height };
}

function drawLightningPath(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  jitter: number,
  color: string,
  lineWidth: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  const steps = 8;
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    const bx = x0 + (x1 - x0) * f;
    const by = y0 + (y1 - y0) * f;
    const n = Math.sin(seed * 13.7 + i * 7.3) * jitter;
    const n2 = Math.cos(seed * 9.1 + i * 11.1) * jitter * 0.6;
    ctx.lineTo(bx + n, by + n2);
  }
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = lineWidth * 4;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(1, lineWidth * 0.36);
  ctx.stroke();
  ctx.restore();
}

/**
 * Aplica una pila ordenada de efectos editables sobre el lienzo compuesto 9:16.
 */
export function applyEffectStack(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scratchCanvas: HTMLCanvasElement,
  effects: EffectInstance[],
  context: {
    time: number;
    shotLocalTime: number;
    shotProgress: number;
    bpm: number;
    media: UploadedMediaItem[];
  },
) {
  const activeEffects = effects.filter((e) => e.enabled);
  if (activeEffects.length === 0) return;

  const sCtx = scratchCanvas.getContext('2d')!;
  if (scratchCanvas.width !== W || scratchCanvas.height !== H) {
    scratchCanvas.width = W;
    scratchCanvas.height = H;
  }

  for (const fx of activeEffects) {
    const { intensity, speed, primaryColor, secondaryColor, thickness, beatSync, text, showBubble } = fx.params;
    const pulse = getBeatPulse(context.time, context.bpm, beatSync, speed);
    const t = context.time * speed;

    // Captura instantánea del frame actual antes de aplicar cada capa apilable
    sCtx.clearRect(0, 0, W, H);
    sCtx.drawImage(ctx.canvas, 0, 0, W, H);

    switch (fx.type) {
      case 'shake_ritmo': {
        const zoom = 1 + intensity * (0.04 + pulse * 0.1);
        const dx = Math.sin(t * 28) * W * 0.012 * intensity * pulse;
        const dy = Math.cos(t * 34) * H * 0.01 * intensity * pulse;
        const rot = Math.sin(t * 17) * 0.018 * intensity * pulse;
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.translate(W / 2 + dx, H / 2 + dy);
        ctx.rotate(rot);
        ctx.scale(zoom, zoom);
        ctx.drawImage(scratchCanvas, -W / 2, -H / 2, W, H);
        ctx.restore();
        break;
      }

      case 'collage_2x2': {
        const cellW = W / 2;
        const cellH = H / 2;
        ctx.fillStyle = '#09090D';
        ctx.fillRect(0, 0, W, H);

        for (let i = 0; i < 4; i++) {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const enter = Math.min(1, Math.max(0, (context.shotLocalTime * speed * 2.2 - i * 0.12)));
          const ease = 1 - Math.pow(1 - enter, 3);
          const offsetX = col === 0 ? -(1 - ease) * cellW * 0.5 : (1 - ease) * cellW * 0.5;
          const mediaItem = context.media.length > 0 ? context.media[i % context.media.length] : undefined;
          const draw = getMediaDrawable(mediaItem, scratchCanvas);

          ctx.save();
          ctx.beginPath();
          ctx.rect(col * cellW + 3, row * cellH + 3, cellW - 6, cellH - 6);
          ctx.clip();
          const z = 1.05 + pulse * 0.06 * intensity;
          const dw = cellW * z;
          const dh = cellH * z;
          drawCover(
            ctx,
            draw.source,
            draw.w,
            draw.h,
            col * cellW - (dw - cellW) / 2 + offsetX,
            row * cellH - (dh - cellH) / 2,
            dw,
            dh,
          );
          if (i === 1) {
            ctx.fillStyle = `rgba(0, 229, 255, ${(0.08 * intensity).toFixed(3)})`;
            ctx.fillRect(col * cellW, row * cellH, cellW, cellH);
          } else if (i === 3) {
            ctx.fillStyle = `rgba(255, 0, 127, ${(0.08 * intensity).toFixed(3)})`;
            ctx.fillRect(col * cellW, row * cellH, cellW, cellH);
          }
          ctx.restore();
        }

        // Divisor luminoso
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = 0.7 * intensity;
        ctx.fillRect(cellW - 1.5, 0, 3, H);
        ctx.fillRect(0, cellH - 1.5, W, 3);
        ctx.globalAlpha = 1;

        if (text.trim()) {
          ctx.save();
          const scale = 0.94 + pulse * 0.1 * intensity;
          ctx.translate(W / 2, H / 2);
          ctx.scale(scale, scale);
          const fs = Math.round(W * 0.125);
          ctx.font = `900 ${fs}px Outfit, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(11,11,14,0.84)';
          ctx.fillRect(-W * 0.48, -fs * 0.68, W * 0.96, fs * 1.36);
          ctx.lineWidth = Math.max(4, W * 0.01);
          ctx.strokeStyle = '#09090D';
          ctx.strokeText(text.toUpperCase(), 0, 2);
          ctx.fillStyle = secondaryColor;
          ctx.fillText(text.toUpperCase(), 0, 2);
          ctx.restore();
        }
        break;
      }

      case 'tiras_horizontales': {
        const stripH = H / 3;
        ctx.fillStyle = '#0B0B0E';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 3; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const slide = Math.sin(t * 2.1 + i * 1.1) * W * 0.08 * intensity * dir;
          const mediaItem = context.media.length > 0 ? context.media[i % context.media.length] : undefined;
          const draw = getMediaDrawable(mediaItem, scratchCanvas);
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, i * stripH + 2, W, stripH - 4);
          ctx.clip();
          const dw = W * 1.16;
          drawCover(ctx, draw.source, draw.w, draw.h, -(dw - W) / 2 + slide, i * stripH, dw, stripH);
          if (i === 1) {
            ctx.fillStyle = primaryColor;
            ctx.globalAlpha = 0.14 * intensity;
            ctx.fillRect(0, i * stripH, W, stripH);
            ctx.globalAlpha = 1;
          }
          ctx.restore();

          // Línea de corte
          ctx.fillStyle = i === 1 ? secondaryColor : primaryColor;
          ctx.fillRect(0, i * stripH, W, Math.max(2, thickness * 2.5));
        }
        break;
      }

      case 'tarjetas_3d': {
        // Fondo desenfocado/oscurecido con el propio contenido
        ctx.save();
        ctx.fillStyle = '#09090D';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 0.25;
        ctx.drawImage(scratchCanvas, 0, 0, W, H);
        ctx.restore();

        const count = 4;
        const cardW = W * 0.6;
        const cardH = H * 0.44;
        const spin = Math.sin(t * 1.4);

        for (let i = 0; i < count; i++) {
          const depth = i - 1.5;
          const angle = depth * 0.18 + spin * 0.16 * intensity;
          const cx = W / 2 + depth * W * 0.11 * (0.6 + 0.4 * Math.abs(spin));
          const cy = H / 2 + Math.abs(depth) * 18 + Math.cos(t * 1.8 + i) * 8;
          const scale = 0.78 + (i / count) * 0.28 + pulse * 0.05 * intensity;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.scale(scale, scale);

          // Sombra de tarjeta
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = 24;
          ctx.fillStyle = primaryColor;
          ctx.beginPath();
          ctx.roundRect(-cardW / 2 - 10, -cardH / 2 - 12, cardW + 20, cardH + 54, 14);
          ctx.fill();
          ctx.shadowBlur = 0;

          const mediaItem = context.media.length > 0 ? context.media[i % context.media.length] : undefined;
          const draw = getMediaDrawable(mediaItem, scratchCanvas);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
          ctx.clip();
          drawCover(ctx, draw.source, draw.w, draw.h, -cardW / 2, -cardH / 2, cardW, cardH);
          ctx.restore();

          ctx.fillStyle = '#0E0E14';
          ctx.font = `700 ${Math.round(W * 0.032)}px JetBrains Mono, monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(`0${i + 1} · CORTO`, 0, cardH / 2 + 24);
          ctx.restore();
        }
        break;
      }

      case 'tunel_3d': {
        ctx.fillStyle = '#050609';
        ctx.fillRect(0, 0, W, H);
        const vpX = W / 2;
        const vpY = H / 2;
        const layers = 7;

        for (let i = layers - 1; i >= 0; i--) {
          const zNorm = ((i / layers) + (t * 0.22)) % 1;
          const depth = Math.pow(zNorm, 2.2);
          const distFromCenter = 0.06 + depth * 0.94;
          const cardW = W * (0.09 + depth * 0.28);
          const cardH = H * (0.08 + depth * 0.22);

          for (const side of [-1, 1]) {
            for (const row of [-1, 0, 1]) {
              const cx = vpX + side * W * (0.08 + distFromCenter * 0.56);
              const cy = vpY + row * H * (0.06 + distFromCenter * 0.34);
              const mediaIdx = (i + row + 3 + (side > 0 ? 1 : 0)) % Math.max(1, context.media.length || 1);
              const mediaItem = context.media.length > 0 ? context.media[mediaIdx] : undefined;
              const draw = getMediaDrawable(mediaItem, scratchCanvas);

              ctx.save();
              ctx.globalAlpha = Math.min(1, depth * 1.4) * (0.35 + 0.65 * intensity);
              ctx.translate(cx, cy);
              ctx.transform(1, side * row * 0.08, 0, 1, 0, 0);
              drawCover(ctx, draw.source, draw.w, draw.h, -cardW / 2, -cardH / 2, cardW, cardH);
              ctx.strokeStyle = i % 2 === 0 ? primaryColor : secondaryColor;
              ctx.lineWidth = Math.max(1, depth * 2 * thickness);
              ctx.strokeRect(-cardW / 2, -cardH / 2, cardW, cardH);
              ctx.restore();
            }
          }
        }

        // Glow central del túnel
        const glow = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, W * 0.4);
        glow.addColorStop(0, `${primaryColor}55`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        if (text.trim()) {
          ctx.save();
          ctx.font = `900 ${Math.round(W * 0.095)}px Outfit, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = 18;
          ctx.fillText(text.toUpperCase(), vpX, vpY + H * 0.32);
          ctx.restore();
        }
        break;
      }

      case 'neon_trazo': {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const alpha = (0.38 + pulse * 0.45) * intensity;
        ctx.globalAlpha = alpha;

        // Silueta / marco de energía neón animado en los bordes
        const pad = Math.round(W * 0.04);
        ctx.strokeStyle = primaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 18 * thickness;
        ctx.lineWidth = Math.max(2, 4 * thickness);
        ctx.beginPath();
        ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 24);
        ctx.stroke();

        // Rayos eléctricos recorriendo ambos laterales y el suelo
        const bolts = 6;
        for (let i = 0; i < bolts; i++) {
          const isLeft = i % 2 === 0;
          const xStart = isLeft ? pad + Math.random() * 14 : W - pad - Math.random() * 14;
          const yStart = H * 0.14 + (i * H * 0.12);
          const xEnd = isLeft ? W * 0.24 : W * 0.76;
          const yEnd = yStart + Math.sin(t * 2.4 + i) * H * 0.08;
          drawLightningPath(
            ctx,
            xStart,
            yStart,
            xEnd,
            yEnd,
            t * 5 + i * 2.1,
            24 * intensity,
            i % 2 === 0 ? primaryColor : secondaryColor,
            Math.max(1.8, 3.2 * thickness),
          );
        }

        // Reflejo eléctrico en el suelo inferior
        const floorGrad = ctx.createRadialGradient(W / 2, H * 0.86, 10, W / 2, H * 0.86, W * 0.56);
        floorGrad.addColorStop(0, `${primaryColor}66`);
        floorGrad.addColorStop(0.5, `${secondaryColor}33`);
        floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, H * 0.62, W, H * 0.38);
        ctx.restore();
        break;
      }

      case 'portal_energia': {
        ctx.save();
        const cx = W / 2;
        const cy = H * 0.44;
        const rx = W * (0.31 + pulse * 0.025 * intensity);
        const ry = H * (0.24 + pulse * 0.02 * intensity);
        const pts = 26;

        ctx.globalCompositeOperation = 'screen';
        for (const pass of [
          { color: primaryColor, width: 12 * thickness, blur: 24, amp: 14 },
          { color: secondaryColor, width: 6 * thickness, blur: 12, amp: 10 },
          { color: '#FFFFFF', width: 2.2 * thickness, blur: 4, amp: 6 },
        ]) {
          ctx.beginPath();
          for (let i = 0; i <= pts; i++) {
            const a = (i / pts) * Math.PI * 2;
            const jag = Math.sin(a * 7 + t * 4.5) * pass.amp * intensity + Math.cos(a * 11 - t * 3) * pass.amp * 0.45;
            const px = cx + Math.cos(a) * (rx + jag);
            const py = cy + Math.sin(a) * (ry + jag);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = pass.color;
          ctx.shadowColor = pass.color;
          ctx.shadowBlur = pass.blur;
          ctx.lineWidth = pass.width;
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'glitch_rgb': {
        const shift = (4 + pulse * 18) * intensity * thickness;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.42 * intensity;
        ctx.drawImage(scratchCanvas, shift, 0, W, H);
        ctx.fillStyle = primaryColor;
        ctx.fillRect(0, 0, 0, 0);
        ctx.drawImage(scratchCanvas, -shift, Math.sin(t * 24) * 3, W, H);
        ctx.restore();

        // Cortes horizontales digitales
        const slices = 5;
        for (let i = 0; i < slices; i++) {
          const sy = ((Math.sin(t * 9.3 + i * 4.7) * 0.5 + 0.5) * H);
          const sh = 6 + (i % 3) * 14 * thickness;
          const dx = Math.cos(t * 17 + i * 3.1) * 38 * intensity * (0.4 + pulse * 0.8);
          ctx.drawImage(scratchCanvas, 0, sy, W, sh, dx, sy, W, sh);
        }

        // Líneas de escaneo VHS
        ctx.save();
        ctx.fillStyle = `rgba(0,0,0,${(0.24 * intensity).toFixed(3)})`;
        for (let y = 0; y < H; y += 6) {
          ctx.fillRect(0, y, W, 2);
        }
        ctx.restore();
        break;
      }

      case 'rayos_laser': {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const beamCount = 6;
        for (let i = 0; i < beamCount; i++) {
          const sweep = Math.sin(t * 1.9 + i * 1.15);
          const x0 = i % 2 === 0 ? -40 : W + 40;
          const y0 = H * (0.1 + (i / beamCount) * 0.8);
          const x1 = i % 2 === 0 ? W + 40 : -40;
          const y1 = y0 + sweep * H * 0.35;
          const col = i % 2 === 0 ? primaryColor : secondaryColor;

          ctx.strokeStyle = col;
          ctx.shadowColor = col;
          ctx.shadowBlur = 16;
          ctx.globalAlpha = (0.28 + pulse * 0.48) * intensity;
          ctx.lineWidth = Math.max(2, (3 + (i % 3) * 2) * thickness);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        // Orbes bokeh suaves
        for (let b = 0; b < 10; b++) {
          const bx = ((b * 97 + t * 26) % (W + 80)) - 40;
          const by = ((b * 151 + Math.sin(t + b) * 40) % H);
          const br = 12 + (b % 4) * 14 * thickness;
          ctx.globalAlpha = 0.22 * intensity;
          const grad = ctx.createRadialGradient(bx, by, 1, bx, by, br);
          grad.addColorStop(0, b % 2 === 0 ? primaryColor : secondaryColor);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }

      case 'cristal_roto': {
        const cx = W * 0.72;
        const cy = H * 0.3;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = Math.max(1.2, 2.2 * thickness);
        ctx.globalAlpha = 0.78 * intensity;

        const rays = 14;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + 0.15;
          const len = W * (0.35 + (i % 3) * 0.32);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          const mx = cx + Math.cos(a + 0.05) * len * 0.45;
          const my = cy + Math.sin(a - 0.04) * len * 0.45;
          ctx.lineTo(mx, my);
          ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
          ctx.stroke();
        }

        // Anillos concéntricos de fractura
        for (let r = 1; r <= 3; r++) {
          const rad = r * W * 0.11;
          ctx.beginPath();
          for (let i = 0; i <= 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            const px = cx + Math.cos(a) * (rad + (i % 2) * 14);
            const py = cy + Math.sin(a) * (rad - (i % 2) * 10);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        // Fragmentos volando desde el punto de impacto
        const p = (t * 0.55) % 1;
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          const dist = p * W * 0.72 * intensity;
          const sx = cx + Math.cos(a) * dist;
          const sy = cy + Math.sin(a) * dist;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(t * 2.5 + k);
          ctx.fillStyle = k % 2 === 0 ? `${primaryColor}66` : `${secondaryColor}44`;
          ctx.beginPath();
          ctx.moveTo(-14, -8);
          ctx.lineTo(18, -2);
          ctx.lineTo(4, 18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        break;
      }

      case 'desintegracion': {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const cx = W / 2;
        const cy = H * 0.48;
        const count = 48;
        for (let i = 0; i < count; i++) {
          const prog = ((t * 0.65) + i / count) % 1;
          const angle = i * 2.39996 + t * 0.35;
          const dist = Math.pow(prog, 1.35) * W * 0.72 * intensity;
          const px = cx + Math.cos(angle) * dist;
          const py = cy + Math.sin(angle) * dist - prog * 45;
          const size = (1 - prog) * (10 + (i % 4) * 5) * thickness;
          ctx.fillStyle = i % 2 === 0 ? primaryColor : secondaryColor;
          ctx.globalAlpha = (1 - prog) * intensity;
          ctx.beginPath();
          ctx.rect(px - size / 2, py - size / 2, size, size);
          ctx.fill();
        }
        ctx.restore();
        break;
      }

      case 'zoom_blur': {
        ctx.save();
        const passes = 5;
        for (let p = 1; p <= passes; p++) {
          const s = 1 + p * 0.032 * intensity * (0.5 + pulse * 0.8);
          ctx.globalAlpha = 0.22 / p;
          ctx.drawImage(scratchCanvas, W / 2 - (W * s) / 2, H / 2 - (H * s) / 2, W * s, H * s);
        }
        ctx.restore();

        // Lupa circular opcional (inspirada en Video 1)
        if (showBubble) {
          ctx.save();
          const r = W * 0.145 * (0.9 + 0.1 * pulse);
          const bx = W * 0.22;
          const by = H * 0.2;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.clip();
          const zs = 1.65;
          ctx.drawImage(scratchCanvas, bx - (W * zs) / 2, by - (H * zs) / 2 + H * 0.06, W * zs, H * zs);
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = Math.max(3, 4 * thickness);
          ctx.shadowColor = secondaryColor;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (text.trim()) {
          ctx.save();
          const fs = Math.round(W * 0.115);
          const scale = 0.92 + pulse * 0.12 * intensity;
          ctx.translate(W / 2, H * 0.5);
          ctx.scale(scale, scale);
          ctx.font = `900 ${fs}px Outfit, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(11,11,14,0.72)';
          ctx.fillRect(-W * 0.46, -fs * 0.62, W * 0.92, fs * 1.24);
          ctx.strokeStyle = '#09090D';
          ctx.lineWidth = Math.max(5, W * 0.012);
          ctx.strokeText(text.toUpperCase(), 0, 2);
          ctx.fillStyle = primaryColor;
          ctx.fillText(text.toUpperCase(), 0, 2);
          ctx.restore();
        }
        break;
      }
    }
  }
}

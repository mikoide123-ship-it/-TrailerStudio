import * as THREE from 'three';
import { createCharacterCanvas, drawCartoonCharacter } from './cast';
import { applyEffectStack, evaluateTimeControl } from './effects';
import { evaluateCharacterAtTime, getActiveShot, WORLD_THEMES } from './stories';
import {
  CameraPreset,
  CharacterConfig,
  EffectInstance,
  QaFrame,
  ShotDefinition,
  StoryPreset,
  StudioSettings,
  UploadedMediaItem,
  WorldTheme,
} from './types';
import { bridgeHeightAt, buildWorld, createContactShadowTexture, WorldHandles } from './world';

interface CharacterSpriteHandle {
  id: string;
  group: THREE.Group;
  plane: THREE.Mesh;
  shadow: THREE.Mesh;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

const ACCENT_HEX: Record<ShotDefinition['emphasisColor'], string> = {
  cyan: '#00E5FF',
  magenta: '#FF007F',
  amber: '#FFD166',
  white: '#FFFFFF',
};

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function computeCameraTransform(
  preset: CameraPreset,
  progress: number,
  localTime: number,
  focusX: number,
  focusY: number,
  focusZ: number,
  shake: number,
): { pos: [number, number, number]; target: [number, number, number]; fov: number } {
  const e = easeInOut(Math.max(0, Math.min(1, progress)));
  const impactDecay = Math.exp(-localTime * 3.6) * shake;
  const sx = Math.sin(localTime * 46) * 0.14 * impactDecay;
  const sy = Math.cos(localTime * 53) * 0.11 * impactDecay;

  switch (preset) {
    case 'zoom_impacto': {
      const z = THREE.MathUtils.lerp(11.6, 5.8, Math.pow(e, 0.55));
      const fov = THREE.MathUtils.lerp(56, 42, Math.pow(e, 0.6));
      return {
        pos: [focusX + 0.5 + sx, focusY + 1.85 + sy, z],
        target: [focusX, focusY + 1.45, focusZ],
        fov,
      };
    }
    case 'travelling': {
      const offsetX = THREE.MathUtils.lerp(-3.1, 2.4, e);
      return {
        pos: [focusX + offsetX + sx, focusY + 1.7 + sy, 7.6],
        target: [focusX + offsetX * 0.2, focusY + 1.35, focusZ],
        fov: 45,
      };
    }
    case 'primer_plano': {
      const drift = Math.sin(e * Math.PI) * 0.4;
      return {
        pos: [focusX + drift + sx, focusY + 1.9 + sy, 4.7],
        target: [focusX, focusY + 1.68, focusZ],
        fov: 38,
      };
    }
    case 'contrapicado': {
      return {
        pos: [focusX - 1.3 + e * 0.9 + sx, focusY + 0.65 + sy, 6.4],
        target: [focusX + 0.2, focusY + 1.95, focusZ],
        fov: 50,
      };
    }
    case 'orbita': {
      const angle = THREE.MathUtils.lerp(-0.95, 0.95, e);
      const radius = 8.4;
      return {
        pos: [
          focusX + Math.sin(angle) * radius + sx,
          focusY + 2.4 + Math.sin(e * Math.PI) * 0.7 + sy,
          focusZ + Math.cos(angle) * radius,
        ],
        target: [focusX * 0.4, focusY + 1.45, 0],
        fov: 46,
      };
    }
    case 'seguimiento': {
      return {
        pos: [focusX - 1.1 + sx, focusY + 1.25 + sy, 6.2],
        target: [focusX + 0.9, focusY + 1.25, focusZ],
        fov: 52,
      };
    }
    case 'general':
    default: {
      return {
        pos: [THREE.MathUtils.lerp(-1.4, 1.4, e) + sx, 3.6 + sy, 11.4],
        target: [0, 2.5, 0],
        fov: 48,
      };
    }
  }
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawMediaCover(
  ctx: CanvasRenderingContext2D,
  item: UploadedMediaItem,
  W: number,
  H: number,
  zoom: number,
  panX: number,
) {
  let srcW = 0;
  let srcH = 0;
  let source: CanvasImageSource | null = null;
  if (item.kind === 'image' && item.element instanceof HTMLImageElement && item.element.complete) {
    srcW = item.element.naturalWidth;
    srcH = item.element.naturalHeight;
    source = item.element;
  } else if (item.kind === 'video' && item.element instanceof HTMLVideoElement && item.element.readyState >= 2) {
    srcW = item.element.videoWidth;
    srcH = item.element.videoHeight;
    source = item.element;
  }
  if (!source || !srcW || !srcH) return false;

  const srcRatio = srcW / srcH;
  const dstRatio = W / H;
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

  const dw = W * zoom;
  const dh = H * zoom;
  ctx.drawImage(source, sx, sy, sw, sh, (W - dw) / 2 + panX, (H - dh) / 2, dw, dh);
  return true;
}

export class CartoonStudioEngine {
  public readonly isSoftwareGl: boolean;
  private glCanvas: HTMLCanvasElement;
  private scratchCanvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private world: WorldHandles;
  private outputCanvas: HTMLCanvasElement;
  private outCtx: CanvasRenderingContext2D;
  private shadowTex: THREE.CanvasTexture;
  private sprites = new Map<string, CharacterSpriteHandle>();
  private currentThemeId: WorldTheme['id'] = 'noche_neon';
  private lastWorldTime = 0;

  // Cámara libre orbital controlada por arrastre
  public orbitYaw = 0.15;
  public orbitPitch = 0.16;
  public orbitDist = 9.2;

  constructor(outputCanvas: HTMLCanvasElement, initialTheme: WorldTheme) {
    this.isSoftwareGl = detectSoftwareGl();
    this.outputCanvas = outputCanvas;
    this.outCtx = outputCanvas.getContext('2d')!;
    this.scratchCanvas = document.createElement('canvas');
    this.scratchCanvas.width = outputCanvas.width || 540;
    this.scratchCanvas.height = outputCanvas.height || 960;

    this.glCanvas = document.createElement('canvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.glCanvas,
      antialias: !this.isSoftwareGl,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(1);

    this.resize(outputCanvas.width || 540, outputCanvas.height || 960);
    this.world = buildWorld(this.renderer, initialTheme, this.isSoftwareGl);
    this.currentThemeId = initialTheme.id;
    this.shadowTex = createContactShadowTexture();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.world.scene, this.world.camera);
    }
  }

  public resize(width: number, height: number) {
    this.outputCanvas.width = width;
    this.outputCanvas.height = height;
    this.scratchCanvas.width = width;
    this.scratchCanvas.height = height;
    this.renderer.setSize(width, height, false);
    if (this.world) {
      this.world.camera.aspect = width / height;
      this.world.camera.updateProjectionMatrix();
    }
  }

  private ensureSprite(config: CharacterConfig): CharacterSpriteHandle {
    const existing = this.sprites.get(config.id);
    if (existing) return existing;

    const canvas = createCharacterCanvas();
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

    const group = new THREE.Group();
    const height = 2.65;
    const width = height * (canvas.width / canvas.height);

    const geo = new THREE.PlaneGeometry(width, height);
    geo.translate(0, height / 2 - 0.1, 0);

    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
    });
    const plane = new THREE.Mesh(geo, mat);
    plane.renderOrder = 4;
    group.add(plane);

    const shadowGeo = new THREE.PlaneGeometry(1.45, 0.72);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.03;
    shadow.renderOrder = 2;
    group.add(shadow);

    this.world.scene.add(group);
    const handle: CharacterSpriteHandle = { id: config.id, group, plane, shadow, canvas, ctx, texture };
    this.sprites.set(config.id, handle);
    return handle;
  }

  public syncCharacters(characters: CharacterConfig[]) {
    const activeIds = new Set(characters.map((c) => c.id));
    for (const [id, handle] of this.sprites.entries()) {
      if (!activeIds.has(id)) {
        this.world.scene.remove(handle.group);
        handle.plane.geometry.dispose();
        (handle.plane.material as THREE.Material).dispose();
        handle.shadow.geometry.dispose();
        (handle.shadow.material as THREE.Material).dispose();
        handle.texture.dispose();
        this.sprites.delete(id);
      }
    }
    for (const c of characters) {
      this.ensureSprite(c);
    }
  }

  public renderFrame(
    story: StoryPreset,
    rawTime: number,
    settings: StudioSettings,
    options?: {
      isExporting?: boolean;
      drawGuides?: boolean;
      globalEffects?: EffectInstance[];
      media?: UploadedMediaItem[];
    },
  ) {
    const globalEffects = options?.globalEffects ?? [];
    const media = options?.media ?? [];
    const theme = WORLD_THEMES[story.themeId];
    if (this.currentThemeId !== theme.id) {
      this.world.applyTheme(theme);
      this.currentThemeId = theme.id;
    }

    // 1. Evaluador temporal global (Slow Motion, Speed, Reverse y rampas)
    const globalRawProgress = Math.max(0, Math.min(1, rawTime / Math.max(0.001, story.totalDuration)));
    const globalWarpedProgress = evaluateTimeControl(globalRawProgress, settings.globalTimeControl);
    const effectiveGlobalTime = globalWarpedProgress * story.totalDuration;

    const { shot, index: shotIdx, localTime: rawShotLocal, progress: rawShotProgress } = getActiveShot(
      story.shots,
      effectiveGlobalTime,
    );

    // Evaluador temporal específico del plano (anula o modula encima del global)
    const shotControl = shot.timeControl;
    const effectiveShotProgress = shotControl
      ? evaluateTimeControl(rawShotProgress, shotControl)
      : rawShotProgress;
    const effectiveShotLocal = effectiveShotProgress * shot.duration;
    const time = shot.start + effectiveShotLocal;

    const dt = Math.max(0.008, Math.min(0.1, Math.abs(time - this.lastWorldTime) || 0.016));
    this.lastWorldTime = time;

    // Pila combinada de efectos activos: primero globales, luego los del plano
    const combinedEffects: EffectInstance[] = [
      ...globalEffects,
      ...(shot.effects ?? []),
    ];
    const hasNeonOutline = combinedEffects.some(
      (fx) => fx.enabled && (fx.type === 'neon_trazo' || fx.type === 'portal_energia'),
    );
    const activeNeon = combinedEffects.find(
      (fx) => fx.enabled && (fx.type === 'neon_trazo' || fx.type === 'portal_energia'),
    );

    const W = this.outputCanvas.width;
    const H = this.outputCanvas.height;
    const ctx = this.outCtx;
    ctx.clearRect(0, 0, W, H);

    // Sincronizar elementos de video subidos si están activos
    if (media.length > 0 && (settings.sourceMode === 'medios' || settings.sourceMode === 'mixto')) {
      const vidItem = media[shotIdx % media.length];
      if (vidItem?.kind === 'video' && vidItem.element instanceof HTMLVideoElement && vidItem.duration > 0.1) {
        const targetVidTime = (effectiveShotProgress * vidItem.duration) % Math.max(0.1, vidItem.duration);
        if (Math.abs(vidItem.element.currentTime - targetVidTime) > 0.18) {
          try {
            vidItem.element.currentTime = targetVidTime;
          } catch {
            // Ignorar si aún no cargaron los metadatos
          }
        }
      }
    }

    // 2. Renderizar capa base (Escena 3D, Medios subidos o Mixto)
    let drewMediaFull = false;
    if (settings.sourceMode === 'medios' && media.length > 0) {
      const chosen = media[shotIdx % media.length];
      const zoom = 1.04 + effectiveShotProgress * 0.08;
      const pan = Math.sin(effectiveShotProgress * Math.PI) * W * 0.03;
      drewMediaFull = drawMediaCover(ctx, chosen, W, H, zoom, pan);
    }

    if (!drewMediaFull) {
      this.syncCharacters(story.characters);

      let focusPos: [number, number, number] = [0, bridgeHeightAt(0), 0];
      for (const cfg of story.characters) {
        const sprite = this.ensureSprite(cfg);
        const pose = shot.poses[cfg.id] ?? {
          x: cfg.id === story.characters[0]?.id ? -1 : 1,
          z: 0,
          facing: cfg.facing,
          action: 'reposo' as const,
          expression: 'neutral' as const,
          talking: false,
          walkSpeed: 0,
        };
        const evalState = evaluateCharacterAtTime(pose, effectiveShotLocal, shot.duration, time);
        const groundY = bridgeHeightAt(evalState.x);

        sprite.group.position.set(evalState.x, groundY, evalState.z);
        sprite.plane.scale.setScalar(cfg.scale);
        sprite.shadow.scale.set(cfg.scale, 1, cfg.scale);

        // Halo eléctrico neón alrededor del personaje cuando el efecto neón está activo
        sprite.ctx.save();
        if (hasNeonOutline && activeNeon) {
          sprite.ctx.shadowColor = activeNeon.params.primaryColor;
          sprite.ctx.shadowBlur = Math.round(18 * activeNeon.params.thickness);
        }
        drawCartoonCharacter(sprite.ctx, cfg, {
          action: pose.action,
          expression: pose.expression,
          phase: evalState.phase,
          time,
          talking: pose.talking,
          facing: evalState.facing,
        });
        sprite.ctx.restore();
        sprite.texture.needsUpdate = true;

        if (cfg.id === shot.focusCharacterId) {
          focusPos = [evalState.x, groundY, evalState.z];
        }
      }

      // Actualizar cámara (Director o Libre orbital)
      const cam = this.world.camera;
      if (settings.cameraMode === 'libre' && !options?.isExporting) {
        const cx = Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        const cy = bridgeHeightAt(0) + 1.4 + Math.sin(this.orbitPitch) * this.orbitDist;
        const cz = Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        cam.position.set(cx, Math.max(0.8, cy), cz);
        cam.lookAt(0, bridgeHeightAt(0) + 1.25, 0);
        if (Math.abs(cam.fov - 46) > 0.1) {
          cam.fov = 46;
          cam.updateProjectionMatrix();
        }
      } else {
        const c = computeCameraTransform(
          shot.camera,
          effectiveShotProgress,
          effectiveShotLocal,
          focusPos[0],
          focusPos[1],
          focusPos[2],
          shot.shake,
        );
        cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
        cam.lookAt(c.target[0], c.target[1], c.target[2]);
        if (Math.abs(cam.fov - c.fov) > 0.05) {
          cam.fov = c.fov;
          cam.updateProjectionMatrix();
        }
      }

      for (const sprite of this.sprites.values()) {
        sprite.plane.lookAt(cam.position.x, sprite.group.position.y, cam.position.z);
      }

      this.world.update(time, dt, theme);
      this.renderer.render(this.world.scene, cam);

      // En modo mixto dibujamos primero el medio subido de fondo y la escena 3D encima con transparencia sutil
      if (settings.sourceMode === 'mixto' && media.length > 0) {
        const chosen = media[shotIdx % media.length];
        drawMediaCover(ctx, chosen, W, H, 1.04, 0);
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.glCanvas, 0, 0, W, H);
        ctx.restore();
      } else {
        ctx.drawImage(this.glCanvas, 0, 0, W, H);
      }
    }

    // 3. Aplicar pila de efectos virales editables en orden exacto
    applyEffectStack(ctx, W, H, this.scratchCanvas, combinedEffects, {
      time,
      shotLocalTime: rawShotLocal,
      shotProgress: effectiveShotProgress,
      bpm: story.bpm,
      media,
    });

    // 4. Viñeta cinematográfica, grano y transición breve
    if (settings.showVignette) {
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.25, W * 0.5, H * 0.5, H * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(4,4,10,0.5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    if (settings.showFilmGrain) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i < 160; i++) {
        const gx = (i * 173 + Math.floor(time * 97) * 53) % W;
        const gy = (i * 251 + Math.floor(time * 61) * 37) % H;
        ctx.fillRect(gx, gy, 2, 2);
      }
      ctx.restore();
    }

    if (shotIdx > 0 && rawShotLocal < 0.14) {
      const a = (1 - rawShotLocal / 0.14) * 0.22;
      ctx.fillStyle = `rgba(0,229,255,${a.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 5. Gancho viral superior
    if (settings.showHookBanner && story.hookText.trim() && shotIdx === 0) {
      const introPop = Math.min(1, rawShotLocal / 0.18);
      const scale = 0.85 + 0.15 * Math.sin(introPop * (Math.PI / 2));
      ctx.save();
      ctx.translate(W / 2, H * 0.14);
      ctx.scale(scale, scale);

      const fontSize = Math.round(W * 0.048);
      ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
      const text = story.hookText.toUpperCase();
      const tw = Math.min(W * 0.84, ctx.measureText(text).width + 38);
      const bh = fontSize + 24;

      ctx.fillStyle = 'rgba(11,11,14,0.88)';
      ctx.strokeStyle = '#FF007F';
      ctx.lineWidth = Math.max(2, W * 0.0045);
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -bh / 2, tw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, 2, W * 0.8);
      ctx.restore();
    }

    // 6. Subtítulos dinámicos estilo TikTok
    if (settings.showSubtitles && shot.caption.trim()) {
      this.drawTikTokSubtitles(ctx, W, H, shot, effectiveShotProgress);
    }

    // 7. Guías de zona segura TikTok / Reels (solo vista previa)
    if (settings.showSafeGuides && options?.drawGuides && !options?.isExporting) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0,229,255,0.45)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W * 0.06, H * 0.09, W * 0.78, H * 0.73);
      ctx.fillStyle = 'rgba(255,0,127,0.14)';
      ctx.fillRect(W * 0.85, H * 0.42, W * 0.13, H * 0.4);
      ctx.fillRect(0, H * 0.83, W, H * 0.17);
      ctx.restore();
    }
  }

  private drawTikTokSubtitles(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    shot: ShotDefinition,
    progress: number,
  ) {
    const words = shot.caption.split(/\s+/).filter(Boolean);
    if (!words.length) return;

    const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * (words.length + 0.4)));
    const accent = ACCENT_HEX[shot.emphasisColor];
    const fontSize = Math.round(W * 0.066);
    const lineHeight = fontSize * 1.24;

    ctx.save();
    ctx.font = `800 ${fontSize}px Outfit, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const maxWidth = W * 0.84;
    const lines = wrapLines(ctx, shot.caption, maxWidth);
    const totalH = lines.length * lineHeight;
    const baseY = H * 0.74 - totalH / 2;

    const scrim = ctx.createLinearGradient(0, baseY - fontSize * 1.2, 0, H);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(0.45, 'rgba(6,6,12,0.52)');
    scrim.addColorStop(1, 'rgba(6,6,12,0.75)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, baseY - fontSize * 1.2, W, H - (baseY - fontSize * 1.2));

    let runningWordIndex = 0;
    lines.forEach((line, li) => {
      const lineWords = line.split(/\s+/);
      const totalLineW = ctx.measureText(line).width;
      let cursorX = (W - totalLineW) / 2;
      const y = baseY + li * lineHeight;

      for (const word of lineWords) {
        const wWidth = ctx.measureText(word).width;
        const isActive = runningWordIndex === activeWordIdx;
        const isPast = runningWordIndex < activeWordIdx;

        ctx.save();
        const cx = cursorX + wWidth / 2;
        ctx.translate(cx, y);
        if (isActive) ctx.scale(1.1, 1.1);

        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = Math.max(6, W * 0.013);
        ctx.strokeText(word, -wWidth / 2, 0);

        ctx.fillStyle = isActive ? accent : isPast ? '#FFFFFF' : 'rgba(240,244,248,0.72)';
        ctx.fillText(word, -wWidth / 2, 0);
        ctx.restore();

        cursorX += wWidth + ctx.measureText(' ').width;
        runningWordIndex++;
      }
    });

    ctx.restore();
  }

  public afterDrawSchedule(cb: () => void): number {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        window.setTimeout(cb, 64);
      }
    };
    return window.setTimeout(poll, 6);
  }

  public captureWalkCycleQa(
    story: StoryPreset,
    settings: StudioSettings,
    globalEffects: EffectInstance[] = [],
    media: UploadedMediaItem[] = [],
  ): QaFrame[] {
    const walkShot =
      story.shots.find((s) => Object.values(s.poses).some((p) => p.action === 'caminar' || p.action === 'correr')) ??
      story.shots[0];

    const savedW = this.outputCanvas.width;
    const savedH = this.outputCanvas.height;
    const qaSettings: StudioSettings = { ...settings, cameraMode: 'director', showSafeGuides: false };
    this.resize(360, 640);

    const frames: QaFrame[] = [];
    const baseT = walkShot.start + Math.min(0.4, walkShot.duration * 0.2);
    const step = 0.14;

    for (let i = 0; i < 4; i++) {
      const t = Math.min(story.totalDuration - 0.05, baseT + i * step);
      this.renderFrame(story, t, qaSettings, { isExporting: true, globalEffects, media });
      frames.push({
        label: `Paso ${i + 1}/4 (${walkShot.label})`,
        time: t,
        frame: Math.round(t * settings.exportFps),
        dataUrl: this.outputCanvas.toDataURL('image/jpeg', 0.85),
        legDeltaLabel: `fase ${(i * 55) % 360}°`,
      });
    }

    this.resize(savedW, savedH);
    this.renderFrame(story, baseT, settings, { drawGuides: true, globalEffects, media });
    return frames;
  }

  public captureShotSheetQa(
    story: StoryPreset,
    settings: StudioSettings,
    globalEffects: EffectInstance[] = [],
    media: UploadedMediaItem[] = [],
  ): QaFrame[] {
    const savedW = this.outputCanvas.width;
    const savedH = this.outputCanvas.height;
    const qaSettings: StudioSettings = { ...settings, cameraMode: 'director', showSafeGuides: false };
    this.resize(360, 640);

    const frames: QaFrame[] = story.shots.slice(0, 6).map((shot, idx) => {
      const t = shot.start + shot.duration * 0.45;
      this.renderFrame(story, t, qaSettings, { isExporting: true, globalEffects, media });
      return {
        label: `${idx + 1}. ${shot.label}`,
        time: t,
        frame: Math.round(t * settings.exportFps),
        dataUrl: this.outputCanvas.toDataURL('image/jpeg', 0.85),
      };
    });

    this.resize(savedW, savedH);
    return frames;
  }

  public captureCurrentDataUrl(
    story: StoryPreset,
    time: number,
    settings: StudioSettings,
    globalEffects: EffectInstance[] = [],
    media: UploadedMediaItem[] = [],
  ): string {
    this.renderFrame(story, time, settings, { isExporting: true, globalEffects, media });
    return this.outputCanvas.toDataURL('image/png');
  }

  public dispose() {
    for (const handle of this.sprites.values()) {
      handle.plane.geometry.dispose();
      (handle.plane.material as THREE.Material).dispose();
      handle.shadow.geometry.dispose();
      (handle.shadow.material as THREE.Material).dispose();
      handle.texture.dispose();
    }
    this.sprites.clear();
    this.shadowTex.dispose();
    this.world.dispose();
    this.renderer.dispose();
  }
}

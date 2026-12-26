import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Film,
  Footprints,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
const AndroidAppPanel = lazy(() => import('./AndroidAppPanel').then((m) => ({ default: m.AndroidAppPanel })));
const AndroidMobilePreview = lazy(() => import('./AndroidMobilePreview').then((m) => ({ default: m.AndroidMobilePreview })));
import { AudioVisualizer } from './AudioVisualizer';
import { HeroLaunchPreset } from './hero/heroPreset';
const CharacterEditor = lazy(() => import('./CharacterEditor').then((m) => ({ default: m.CharacterEditor })));
const EffectsPanel = lazy(() => import('./EffectsPanel').then((m) => ({ default: m.EffectsPanel })));
const ExportModal = lazy(() => import('./ExportModal').then((m) => ({ default: m.ExportModal })));
import { MediaUploadPanel } from './MediaUploadPanel';
import { MonolithSwitch } from './MonolithSwitch';
const QaPanel = lazy(() => import('./QaPanel').then((m) => ({ default: m.QaPanel })));
const ShotTimelineEditor = lazy(() => import('./ShotTimelineEditor').then((m) => ({ default: m.ShotTimelineEditor })));
import { TimeControlWidget } from './TimeControlWidget';
import { ProceduralAudioEngine } from '../studio/audio';
import {
  createEffectInstance,
  DEFAULT_TIME_CONTROL,
  loadUserEffectPresets,
  saveUserEffectPresets,
} from '../studio/effects';
import { CartoonStudioEngine } from '../studio/engine';
import {
  createVideoRecorder,
  downloadDataUrl,
  getExportDimensions,
  stitchContactSheet,
} from '../studio/exporter';
import { CAMERA_LABELS, getActiveShot, STORY_PRESETS, WORLD_THEMES } from '../studio/stories';
import {
  CharacterConfig,
  CharacterPose,
  EffectInstance,
  EffectParams,
  EffectPreset,
  EffectTypeId,
  QaFrame,
  SfxCue,
  ShotDefinition,
  StoryPreset,
  StudioSettings,
  StudioTab,
  TimeControl,
  UploadedMediaItem,
  WorldThemeId,
} from '../studio/types';

function cloneStory(preset: StoryPreset): StoryPreset {
  return JSON.parse(JSON.stringify(preset)) as StoryPreset;
}

const NAV_TABS: { id: StudioTab; label: string }[] = [
  { id: 'historia', label: 'Historia' },
  { id: 'efectos', label: 'Efectos' },
  { id: 'personajes', label: 'Personajes' },
  { id: 'planos', label: 'Planos' },
  { id: 'audio', label: 'Audio' },
  { id: 'qa', label: 'QA' },
  { id: 'android', label: 'Android' },
];

const INITIAL_SETTINGS: StudioSettings = {
  showSubtitles: true,
  showHookBanner: true,
  showVignette: true,
  showSafeGuides: false,
  showFilmGrain: false,
  audioEnabled: true,
  musicVolume: 0.52,
  sfxVolume: 0.78,
  playbackSpeed: 1,
  loop: true,
  cameraMode: 'director',
  exportResolution: '1080p',
  exportFps: 60,
  sourceMode: 'escena_3d',
  globalTimeControl: { ...DEFAULT_TIME_CONTROL },
};

function PanelFallback() {
  return (
    <div className="space-y-4 py-1" role="status" aria-live="polite" aria-label="Cargando módulo">
      <div className="space-y-2">
        <div className="h-4 w-2/5 rounded-md oled-skeleton" />
        <div className="h-3 w-4/5 rounded-md oled-skeleton" />
      </div>
      <div className="h-24 w-full rounded-xl oled-skeleton" />
      <div className="grid grid-cols-2 gap-2">
        <div className="h-12 rounded-xl oled-skeleton" />
        <div className="h-12 rounded-xl oled-skeleton" />
      </div>
      <div className="h-16 w-full rounded-xl oled-skeleton" />
    </div>
  );
}

interface StudioEditorProps {
  visible: boolean;
  onGoHome: () => void;
  launchPreset: HeroLaunchPreset | null;
  launchNonce: number;
}

export default function StudioEditor({
  visible,
  onGoHome,
  launchPreset,
  launchNonce,
}: StudioEditorProps) {
  const [story, setStory] = useState<StoryPreset>(() => cloneStory(STORY_PRESETS[0]));
  const [settings, setSettings] = useState<StudioSettings>(INITIAL_SETTINGS);
  const [activeTab, setActiveTab] = useState<StudioTab>('historia');
  const [effectScope, setEffectScope] = useState<'global' | 'plano'>('global');
  const [globalEffects, setGlobalEffects] = useState<EffectInstance[]>(() => [
    createEffectInstance('neon_trazo', 'global'),
  ]);
  const [userPresets, setUserPresets] = useState<EffectPreset[]>(() => loadUserEffectPresets());
  const [mediaItems, setMediaItems] = useState<UploadedMediaItem[]>([]);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'escritorio' | 'movil'>('escritorio');
  const [coverMode, setCoverMode] = useState(false);
  const [pulsingSfx, setPulsingSfx] = useState<SfxCue | null>(null);
  const sfxPulseTimerRef = useRef<number | null>(null);
  const lastAppliedNonceRef = useRef(0);

  useEffect(() => {
    if (!launchPreset || launchNonce === 0 || launchNonce === lastAppliedNonceRef.current) {
      return;
    }
    lastAppliedNonceRef.current = launchNonce;

    const targetEffect: EffectTypeId =
      launchPreset.transition === 'Hyper-Zoom'
        ? 'zoom_blur'
        : launchPreset.transition === 'Match Cut'
          ? 'tarjetas_3d'
          : 'neon_trazo';

    const targetRamp: StudioSettings['globalTimeControl']['ramp'] =
      launchPreset.transition === 'Hyper-Zoom'
        ? 'aceleracion'
        : launchPreset.transition === 'Time Machine'
          ? 'slow_en_pico'
          : 'constante';

    const targetSpeed = launchPreset.engine === 'Neural Blend' ? 0.75 : 1;

    setSettings((prev) => ({
      ...prev,
      exportFps: 60,
      playbackSpeed: targetSpeed,
      globalTimeControl: {
        ...prev.globalTimeControl,
        ramp: targetRamp,
        speed: targetSpeed,
      },
    }));

    setGlobalEffects((prev) => {
      const exists = prev.some((fx) => fx.type === targetEffect);
      if (exists) {
        return prev.map((fx) =>
          fx.type === targetEffect ? { ...fx, enabled: true } : fx,
        );
      }
      return [createEffectInstance(targetEffect, 'global'), ...prev];
    });

    if (launchPreset.entryAction === 'render') {
      setEffectScope('global');
      setActiveTab('efectos');
      setViewMode('escritorio');
    } else if (launchPreset.entryAction === 'new') {
      setActiveTab('historia');
      setViewMode('escritorio');
    }
  }, [launchPreset, launchNonce]);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [exportState, setExportState] = useState<{ active: boolean; progress: number; message: string | null }>({
    active: false,
    progress: 0,
    message: null,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [walkFrames, setWalkFrames] = useState<QaFrame[]>([]);
  const [shotFrames, setShotFrames] = useState<QaFrame[]>([]);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [qaBusy, setQaBusy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileMirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CartoonStudioEngine | null>(null);
  const audioRef = useRef<ProceduralAudioEngine | null>(null);
  const recorderRef = useRef<{ stop: () => void } | null>(null);

  // Referencias mutables para mantener 60 fps sin recrear WebGLRenderer
  const storyRef = useRef(story);
  const settingsRef = useRef(settings);
  const globalEffectsRef = useRef(globalEffects);
  const mediaRef = useRef(mediaItems);
  const isPlayingRef = useRef(isPlaying);
  const timeRef = useRef(0);
  const lastShotIdxRef = useRef(-1);
  const exportingRef = useRef(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  storyRef.current = story;
  settingsRef.current = settings;
  globalEffectsRef.current = globalEffects;
  mediaRef.current = mediaItems;
  isPlayingRef.current = isPlaying;

  const audioEngine = useMemo(() => new ProceduralAudioEngine(), []);
  audioRef.current = audioEngine;

  const activeShotInfo = useMemo(() => getActiveShot(story.shots, currentTime), [story.shots, currentTime]);

  useEffect(() => {
    audioEngine.setSettings(settings.audioEnabled, settings.musicVolume, settings.sfxVolume);
  }, [audioEngine, settings.audioEnabled, settings.musicVolume, settings.sfxVolume]);

  useEffect(() => {
    saveUserEffectPresets(userPresets);
  }, [userPresets]);

  // Limpiar URLs temporales de medios y timers UI al desmontar
  useEffect(() => {
    return () => {
      mediaRef.current.forEach((m) => URL.revokeObjectURL(m.url));
      if (sfxPulseTimerRef.current) window.clearTimeout(sfxPulseTimerRef.current);
    };
  }, []);

  // Inicializar motor Three.js una sola vez
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: CartoonStudioEngine;
    try {
      engine = new CartoonStudioEngine(canvas, WORLD_THEMES[storyRef.current.themeId]);
    } catch {
      setErrorMsg('No se pudo inicializar WebGL en este navegador. Intenta activar la aceleración por hardware.');
      return;
    }
    engineRef.current = engine;

    engine.renderFrame(storyRef.current, timeRef.current, settingsRef.current, {
      drawGuides: true,
      globalEffects: globalEffectsRef.current,
      media: mediaRef.current,
    });

    let alive = true;
    let frameId = 0;
    let timeoutId = 0;
    let lastPerf = performance.now();
    let lastUiSync = 0;

    const step = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.08, Math.max(0, (now - lastPerf) / 1000));
      lastPerf = now;

      const s = storyRef.current;
      const cfg = settingsRef.current;

      if (isPlayingRef.current || exportingRef.current) {
        let nextT = timeRef.current + dt * (exportingRef.current ? 1 : cfg.playbackSpeed);
        if (nextT >= s.totalDuration) {
          if (exportingRef.current) {
            nextT = s.totalDuration;
            timeRef.current = nextT;
            recorderRef.current?.stop();
            recorderRef.current = null;
          } else if (cfg.loop) {
            nextT = nextT % s.totalDuration;
            lastShotIdxRef.current = -1;
          } else {
            nextT = s.totalDuration;
            setIsPlaying(false);
          }
        }
        timeRef.current = nextT;

        const shotData = getActiveShot(s.shots, nextT);
        if (shotData.index !== lastShotIdxRef.current) {
          lastShotIdxRef.current = shotData.index;
          audioEngine.triggerSfx(shotData.shot.sfx);
        }
        const effectiveBpm = s.bpm * Math.max(0.4, Math.min(2, cfg.globalTimeControl.speed));
        audioEngine.tickBeat(nextT, effectiveBpm);
      }

      engine.renderFrame(s, timeRef.current, cfg, {
        isExporting: exportingRef.current,
        drawGuides: !exportingRef.current,
        globalEffects: globalEffectsRef.current,
        media: mediaRef.current,
      });

      const mirror = mobileMirrorCanvasRef.current;
      if (mirror) {
        const mctx = mirror.getContext('2d');
        if (mctx) {
          mctx.drawImage(canvas, 0, 0, mirror.width, mirror.height);
        }
      }

      if (now - lastUiSync > 50) {
        lastUiSync = now;
        setCurrentTime(timeRef.current);
        if (exportingRef.current) {
          setExportState({
            active: true,
            progress: Math.min(100, Math.round((timeRef.current / s.totalDuration) * 100)),
            message: null,
          });
        }
      }

      if (engine.isSoftwareGl) {
        timeoutId = engine.afterDrawSchedule(() => step(performance.now()));
      } else {
        frameId = requestAnimationFrame(step);
      }
    };

    if (engine.isSoftwareGl) {
      timeoutId = engine.afterDrawSchedule(() => step(performance.now()));
    } else {
      frameId = requestAnimationFrame(step);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      recorderRef.current?.stop();
      audioEngine.dispose();
      engine.dispose();
      engineRef.current = null;
    };
  }, [audioEngine]);

  const seekTo = useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(storyRef.current.totalDuration, t));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    lastShotIdxRef.current = getActiveShot(storyRef.current.shots, clamped).index;
    engineRef.current?.renderFrame(storyRef.current, clamped, settingsRef.current, {
      drawGuides: true,
      globalEffects: globalEffectsRef.current,
      media: mediaRef.current,
    });
    const src = canvasRef.current;
    const mirror = mobileMirrorCanvasRef.current;
    if (src && mirror) {
      const mctx = mirror.getContext('2d');
      if (mctx) {
        mctx.drawImage(src, 0, 0, mirror.width, mirror.height);
      }
    }
  }, []);

  const togglePlay = () => {
    const next = !isPlaying;
    if (next) {
      audioEngine.ensureContext();
      audioEngine.startAmbient();
      if (timeRef.current >= story.totalDuration - 0.05) {
        seekTo(0);
      }
    } else {
      audioEngine.stopAmbient();
    }
    setIsPlaying(next);
  };

  const handleLoadStory = (preset: StoryPreset) => {
    setStory(cloneStory(preset));
    setWalkFrames([]);
    setShotFrames([]);
    setSheetUrl(null);
    seekTo(0);
    lastShotIdxRef.current = -1;
  };

  const handleChangeTheme = (themeId: WorldThemeId) => {
    setStory((prev) => ({ ...prev, themeId }));
  };

  const handleChangeCharacter = (id: string, patch: Partial<CharacterConfig>) => {
    setStory((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleUpdateShot = (index: number, patch: Partial<ShotDefinition>) => {
    setStory((prev) => ({
      ...prev,
      shots: prev.shots.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const handleUpdateShotTimeControl = (index: number, tc: TimeControl) => {
    setStory((prev) => ({
      ...prev,
      shots: prev.shots.map((s, i) => (i === index ? { ...s, timeControl: tc } : s)),
    }));
  };

  const handleUpdatePose = (shotIndex: number, charId: string, patch: Partial<CharacterPose>) => {
    setStory((prev) => ({
      ...prev,
      shots: prev.shots.map((s, i) => {
        if (i !== shotIndex) return s;
        const currentPose = s.poses[charId];
        if (!currentPose) return s;
        return {
          ...s,
          poses: {
            ...s.poses,
            [charId]: { ...currentPose, ...patch },
          },
        };
      }),
    }));
  };

  // ---- Gestión de pila de efectos apilables (Global o por Plano) ----
  const activeEffectStack =
    effectScope === 'global'
      ? globalEffects
      : story.shots[activeShotInfo.index]?.effects ?? [];

  const updateActiveStack = (updater: (prev: EffectInstance[]) => EffectInstance[]) => {
    if (effectScope === 'global') {
      setGlobalEffects((prev) => updater(prev));
    } else {
      const idx = activeShotInfo.index;
      setStory((prev) => ({
        ...prev,
        shots: prev.shots.map((s, i) =>
          i === idx ? { ...s, effects: updater(s.effects ?? []) } : s,
        ),
      }));
    }
  };

  const handleAddEffect = (type: EffectTypeId) => {
    const instance = createEffectInstance(type, effectScope);
    updateActiveStack((prev) => [...prev, instance]);
  };

  const handleToggleEffect = (id: string) => {
    updateActiveStack((prev) =>
      prev.map((fx) => (fx.id === id ? { ...fx, enabled: !fx.enabled } : fx)),
    );
  };

  const handleMoveEffect = (id: string, dir: -1 | 1) => {
    updateActiveStack((prev) => {
      const idx = prev.findIndex((fx) => fx.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleRemoveEffect = (id: string) => {
    updateActiveStack((prev) => prev.filter((fx) => fx.id !== id));
  };

  const handleUpdateEffectParams = (id: string, patch: Partial<EffectParams>) => {
    updateActiveStack((prev) =>
      prev.map((fx) =>
        fx.id === id ? { ...fx, params: { ...fx.params, ...patch } } : fx,
      ),
    );
  };

  // Manejadores directos sobre la pila global para la vista previa móvil Android
  const handleAddGlobalEffect = (type: EffectTypeId) => {
    setGlobalEffects((prev) => [...prev, createEffectInstance(type, 'global')]);
  };

  const handleToggleGlobalEffect = (id: string) => {
    setGlobalEffects((prev) =>
      prev.map((fx) => (fx.id === id ? { ...fx, enabled: !fx.enabled } : fx)),
    );
  };

  const handleUpdateGlobalEffectParams = (id: string, patch: Partial<EffectParams>) => {
    setGlobalEffects((prev) =>
      prev.map((fx) =>
        fx.id === id ? { ...fx, params: { ...fx.params, ...patch } } : fx,
      ),
    );
  };

  const handleRemoveGlobalEffect = (id: string) => {
    setGlobalEffects((prev) => prev.filter((fx) => fx.id !== id));
  };

  const handleDownloadAndroidZip = () => {
    void import('../android/projectGenerator')
      .then(({ downloadAndroidProjectZip }) =>
        downloadAndroidProjectZip(story, globalEffects, settings),
      )
      .catch(() => {
        setErrorMsg('No se pudo empaquetar el proyecto Android.');
      });
  };

  const handleSavePreset = (name: string) => {
    const preset: EffectPreset = {
      id: `preset_${Date.now()}`,
      name,
      createdAt: Date.now(),
      effects: JSON.parse(JSON.stringify(activeEffectStack)) as EffectInstance[],
    };
    setUserPresets((prev) => [preset, ...prev]);
  };

  const handleApplyPreset = (preset: EffectPreset) => {
    const cloned = (JSON.parse(JSON.stringify(preset.effects)) as EffectInstance[]).map((fx) => ({
      ...fx,
      id: `${fx.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      scope: effectScope,
    }));
    updateActiveStack(() => cloned);
  };

  const handleDeletePreset = (id: string) => {
    setUserPresets((prev) => prev.filter((p) => p.id !== id));
  };

  // ---- Carga de fotos y videos locales ----
  const handleAddMediaFiles = (files: FileList) => {
    const remaining = Math.max(0, 8 - mediaItems.length);
    if (remaining === 0) {
      setErrorMsg('Ya alcanzaste el límite de 8 archivos locales cargados.');
      return;
    }
    const list = Array.from(files).slice(0, remaining);
    const created: UploadedMediaItem[] = [];

    for (const file of list) {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const item: UploadedMediaItem = {
        id: `media_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        kind: isVideo ? 'video' : 'image',
        url,
        duration: 4,
      };

      if (isVideo) {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.onloadedmetadata = () => {
          item.duration = video.duration || 4;
          setMediaItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, duration: item.duration } : m)));
        };
        item.element = video;
      } else {
        const img = new Image();
        img.src = url;
        item.element = img;
      }
      created.push(item);
    }

    setMediaItems((prev) => [...prev, ...created]);
    if (settings.sourceMode === 'escena_3d') {
      setSettings((p) => ({ ...p, sourceMode: 'mixto' }));
    }
  };

  const handleRemoveMedia = (id: string) => {
    setMediaItems((prev) => {
      const found = prev.find((m) => m.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((m) => m.id !== id);
    });
  };

  const handlePreviewSfx = (cue: SfxCue) => {
    audioEngine.ensureContext();
    audioEngine.triggerSfx(cue);
  };

  // ---- Exportación 1080p / 2K a 30 / 60 fps ----
  const handleStartExport = () => {
    setExportModalOpen(false);
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas || exportingRef.current) return;

    setErrorMsg(null);
    audioEngine.ensureContext();
    audioEngine.startAmbient();

    const dims = getExportDimensions(settings.exportResolution);
    engine.resize(dims.width, dims.height);

    exportingRef.current = true;
    timeRef.current = 0;
    lastShotIdxRef.current = -1;
    setIsPlaying(true);
    setExportState({ active: true, progress: 0, message: null });

    const rec = createVideoRecorder(
      canvas,
      settings.audioEnabled ? audioEngine.getMediaStream() : null,
      { fps: settings.exportFps, resolution: settings.exportResolution },
      (blob) => {
        exportingRef.current = false;
        recorderRef.current = null;
        engine.resize(540, 960);
        audioEngine.stopAmbient();
        const url = URL.createObjectURL(blob);
        downloadDataUrl(
          url,
          `${storyRef.current.id}_${settings.exportResolution}_${settings.exportFps}fps.webm`,
        );
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setExportState({
          active: false,
          progress: 100,
          message: `Video exportado en ${dims.label} a ${settings.exportFps} fps.`,
        });
      },
      (msg) => {
        exportingRef.current = false;
        recorderRef.current = null;
        engine.resize(540, 960);
        setExportState({ active: false, progress: 0, message: null });
        setErrorMsg(msg);
      },
    );

    if (rec) {
      recorderRef.current = rec;
    } else {
      exportingRef.current = false;
      engine.resize(540, 960);
    }
  };

  const handleCancelExport = () => {
    exportingRef.current = false;
    recorderRef.current?.stop();
    recorderRef.current = null;
    engineRef.current?.resize(540, 960);
    setExportState({ active: false, progress: 0, message: 'Exportación cancelada.' });
  };

  const handleRunWalkQa = async () => {
    const engine = engineRef.current;
    if (!engine) return;
    setQaBusy(true);
    setIsPlaying(false);
    audioEngine.stopAmbient();
    try {
      const frames = engine.captureWalkCycleQa(story, settings, globalEffects, mediaItems);
      setWalkFrames(frames);
      const sheet = await stitchContactSheet(frames, `${story.title} · Verificación de caminata`);
      setSheetUrl(sheet);
    } catch {
      setErrorMsg('No se pudo generar la secuencia de verificación de caminata.');
    } finally {
      setQaBusy(false);
    }
  };

  const handleRunShotQa = async () => {
    const engine = engineRef.current;
    if (!engine) return;
    setQaBusy(true);
    setIsPlaying(false);
    audioEngine.stopAmbient();
    try {
      const frames = engine.captureShotSheetQa(story, settings, globalEffects, mediaItems);
      setShotFrames(frames);
      const sheet = await stitchContactSheet(frames, `${story.title} · Hoja de planos`);
      setSheetUrl(sheet);
    } catch {
      setErrorMsg('No se pudo generar la hoja de contactos de los planos.');
    } finally {
      setQaBusy(false);
    }
  };

  const handleDownloadCurrentFrame = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const png = engine.captureCurrentDataUrl(story, timeRef.current, settings, globalEffects, mediaItems);
    downloadDataUrl(png, `${story.id}_F${Math.round(timeRef.current * settings.exportFps)}.png`);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (settings.cameraMode !== 'libre') return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !engineRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    engineRef.current.orbitYaw -= dx * 0.008;
    engineRef.current.orbitPitch = Math.max(-0.1, Math.min(0.65, engineRef.current.orbitPitch + dy * 0.006));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (settings.cameraMode !== 'libre' || !engineRef.current) return;
    engineRef.current.orbitDist = Math.max(4.5, Math.min(18, engineRef.current.orbitDist + e.deltaY * 0.01));
  };

  const formatTime = (t: number) => {
    const secs = Math.floor(t);
    const tenths = Math.floor((t - secs) * 10);
    return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}.${tenths}`;
  };

  const timeTag = (tc: TimeControl | undefined) => {
    if (!tc) return '';
    if (tc.reverse) return 'REV';
    if (tc.ramp !== 'constante') return 'RAMPA';
    if (tc.speed < 0.99) return `${tc.speed}×`;
    if (tc.speed > 1.01) return `${tc.speed}×`;
    return '';
  };

  return (
    <div className={visible ? 'min-h-screen bg-[#000000] text-[#F5F5F7] flex flex-col' : 'hidden'}>
        {/* Barra superior ejecutiva de 3 zonas */}
        <header className="lg:sticky lg:top-0 lg:z-30 h-16 px-4 sm:px-5 lg:px-8 border-b border-white/[0.08] bg-[#050506] flex items-center justify-between gap-3 sm:gap-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                onGoHome();
              }}
              className="font-display text-lg font-semibold tracking-[-0.02em] text-white hover:text-[#D4D4D8] transition-colors whitespace-nowrap shrink-0"
              title="Volver al inicio"
            >
              Trailer Studio
            </a>

            {launchPreset && (
              <span
                className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B0B0F] border border-white/[0.08] font-mono text-[10px] text-white/75 tabular-nums whitespace-nowrap shrink-0"
                title="Preset aplicado desde la pantalla de inicio"
              >
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full accent-gradient shrink-0" />
                {launchPreset.transition} · {launchPreset.engine}
              </span>
            )}
          </div>

          <nav className="hidden md:flex items-center gap-5" aria-label="Secciones del estudio">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id && viewMode === 'escritorio';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (viewMode === 'movil') setViewMode('escritorio');
                  }}
                  className={`relative text-sm font-medium py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full accent-gradient"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            disabled={exportState.active}
            onClick={() => setExportModalOpen(true)}
            className="px-4 py-2 rounded-lg accent-gradient text-white text-xs font-semibold tabular-nums hover:opacity-95 active:scale-[0.98] transition-[transform,opacity] flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Download className="w-3.5 h-3.5" />
            {exportState.active
              ? `Exportando ${exportState.progress}%`
              : `Exportar ${settings.exportResolution === '2k' ? '2K' : '1080p'} · ${settings.exportFps}fps`}
          </button>
        </header>

        {/* Navegación móvil compacta */}
        <div className="md:hidden flex items-center gap-1 px-4 py-2 border-b border-white/[0.08] overflow-x-auto bg-[#050506]">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (viewMode === 'movil') setViewMode('escritorio');
              }}
              className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 border ${
                activeTab === tab.id && viewMode === 'escritorio'
                  ? 'bg-[#0B0B0F] text-white border-white/[0.24]'
                  : 'text-[#9CA3AF] border-transparent'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && viewMode === 'escritorio' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full accent-gradient"
                />
              )}
            </button>
          ))}
        </div>

        {/* Vista previa móvil Android interactiva (mantiene el canvas WebGL principal montado) */}
        {viewMode === 'movil' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-5 py-2.5 border-b border-white/[0.08] bg-[#000000] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#9CA3AF]">
                Vista previa móvil interactiva · Jetpack Compose + Media3 (API 26–37)
              </span>
              <button
                type="button"
                onClick={() => setViewMode('escritorio')}
                className="px-3 py-1.5 rounded-lg bg-[#0B0B0F] border border-white/[0.08] text-xs font-medium text-white hover:border-white/25 transition-colors flex items-center gap-1.5"
              >
                <Monitor className="w-3.5 h-3.5 text-[#D4D4D8]" />
                Volver a escritorio
              </button>
            </div>
            {(errorMsg || exportState.active || exportState.message) && (
              <div className="px-5 pt-4 max-w-6xl mx-auto w-full space-y-2">
                {errorMsg && (
                  <div className="px-4 py-2.5 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-200 flex items-center justify-between gap-3">
                    <span>{errorMsg}</span>
                    <button
                      type="button"
                      onClick={() => setErrorMsg(null)}
                      className="text-red-300 font-semibold hover:text-white shrink-0"
                    >
                      Cerrar
                    </button>
                  </div>
                )}
                {exportState.active && (
                  <div className="px-4 py-2.5 rounded-lg bg-[#0B0B0F] border border-white/[0.14] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white font-medium">
                        Grabando {getExportDimensions(settings.exportResolution).label} a {settings.exportFps} fps...
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-white tabular-nums">{exportState.progress}%</span>
                        <button
                          type="button"
                          onClick={handleCancelExport}
                          className="text-[#9CA3AF] hover:text-white font-medium"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#000000] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-150"
                        style={{ width: `${exportState.progress}%` }}
                      />
                    </div>
                  </div>
                )}
                {exportState.message && !exportState.active && (
                  <div className="px-4 py-2 rounded-lg bg-[#0B0B0F] border border-white/[0.08] text-xs text-[#E5E7EB] flex items-center justify-between">
                    <span>{exportState.message}</span>
                    <button
                      type="button"
                      onClick={() => setExportState((p) => ({ ...p, message: null }))}
                      className="text-[#9CA3AF] hover:text-white"
                    >
                      Ocultar
                    </button>
                  </div>
                )}
              </div>
            )}
            <Suspense fallback={<PanelFallback />}>
            <AndroidMobilePreview
              monitorNode={
                <canvas
                  ref={mobileMirrorCanvasRef}
                  width={540}
                  height={960}
                  className="w-full h-full block"
                  aria-label="Monitor vertical 9:16 en vista previa móvil Android"
                />
              }
              audioEngine={audioEngine}
              isPlaying={isPlaying}
              story={story}
              stories={STORY_PRESETS}
              settings={settings}
              globalEffects={globalEffects}
              mediaItems={mediaItems}
              onTogglePlay={togglePlay}
              onLoadStory={handleLoadStory}
              onUpdateHookText={(text) => setStory((prev) => ({ ...prev, hookText: text }))}
              onChangeSourceMode={(mode) => setSettings((p) => ({ ...p, sourceMode: mode }))}
              onAddMediaFiles={handleAddMediaFiles}
              onRemoveMedia={handleRemoveMedia}
              onAddEffect={handleAddGlobalEffect}
              onToggleEffect={handleToggleGlobalEffect}
              onUpdateEffectParams={handleUpdateGlobalEffectParams}
              onRemoveEffect={handleRemoveGlobalEffect}
              onChangeGlobalTime={(tc) => setSettings((p) => ({ ...p, globalTimeControl: tc }))}
              onChangeResolution={(res) => setSettings((p) => ({ ...p, exportResolution: res }))}
              onChangeFps={(fps) => setSettings((p) => ({ ...p, exportFps: fps }))}
              onToggleAudio={(enabled) => setSettings((p) => ({ ...p, audioEnabled: enabled }))}
              onStartExport={() => setExportModalOpen(true)}
              onDownloadAndroidZip={handleDownloadAndroidZip}
              onOpenCodePanel={() => {
                setViewMode('escritorio');
                setActiveTab('android');
              }}
            />
            </Suspense>
          </div>
        )}

        {/* Área principal (siempre montada para conservar el contexto WebGL) */}
        <main
          id="inicio"
          className={
            viewMode === 'movil'
              ? 'hidden'
              : coverMode
                ? 'flex-1 flex flex-col items-center w-full max-w-[420px] mx-auto px-2 pb-4 min-h-0 overflow-x-clip'
                : 'flex-1 flex flex-col lg:flex-row lg:items-start min-h-0'
          }
        >
          {/* Escenario central 9:16: en móvil usa contents para que el visor sticky persista sobre todo el scroll; en PC se ancla en columna fija lg:sticky */}
          <section
            className={
              coverMode
                ? 'w-full flex flex-col items-center gap-2 pt-2 min-w-0'
                : 'contents lg:flex lg:flex-1 lg:flex-col lg:items-center lg:justify-between lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:px-10 lg:py-5 lg:gap-4 lg:min-w-0'
            }
          >
            <div
              className={`w-full max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-2 ${
                coverMode ? 'px-2 py-1' : 'px-4 sm:px-6 lg:px-0 pt-4 pb-2 lg:py-0'
              }`}
            >
              <div className="min-w-0">
                <h1 className={`font-display font-semibold tracking-[-0.02em] text-white truncate ${coverMode ? 'text-sm' : 'text-lg'}`}>
                  {story.title}
                </h1>
                <p className="text-xs text-[#9CA3AF] tabular-nums">
                  {coverMode ? 'Z Flip6 Cover · 9:16' : `9:16 · ${WORLD_THEMES[story.themeId].name} · Plano ${activeShotInfo.index + 1}/${story.shots.length} · ${CAMERA_LABELS[activeShotInfo.shot.camera]}`}
                  {!coverMode &&
                    globalEffects.filter((e) => e.enabled).length > 0 &&
                    ` · ${globalEffects.filter((e) => e.enabled).length} ef. globales`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 p-1 bg-[#0B0B0F] border border-white/[0.08] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSettings((p) => ({ ...p, cameraMode: 'director' }))}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      settings.cameraMode === 'director'
                        ? 'bg-[#14141A] text-white border border-white/[0.24]'
                        : 'text-[#9CA3AF] hover:text-white border border-transparent'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    Director
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettings((p) => ({ ...p, cameraMode: 'libre' }))}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      settings.cameraMode === 'libre'
                        ? 'bg-[#14141A] text-white border border-white/[0.24]'
                        : 'text-[#9CA3AF] hover:text-white border border-transparent'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Libre
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCoverMode((prev) => !prev)}
                  aria-pressed={coverMode}
                  title="Modo adaptable para pantalla externa Galaxy Z Flip6 (FlexWindow)"
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    coverMode
                      ? 'accent-gradient border-transparent text-white font-semibold'
                      : 'bg-[#0B0B0F] border-white/[0.08] text-[#D4D4D8] hover:text-white hover:border-white/25'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {coverMode ? 'Salir Z Flip6' : 'Z Flip6 Cover'}
                </button>

                {!coverMode && (
                  <button
                    type="button"
                    onClick={() => setViewMode('movil')}
                    className="px-2.5 py-2 text-xs font-medium rounded-lg bg-[#0B0B0F] border border-white/[0.08] text-[#D4D4D8] hover:text-white hover:border-white/25 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[#D4D4D8]" />
                    Android UI/UX
                  </button>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-0 pb-2 lg:pb-0">
                <div className="px-4 py-2.5 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-200 flex items-center justify-between gap-3">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="text-red-300 font-semibold hover:text-white shrink-0"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}

            {exportState.active && (
              <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-0 pb-2 lg:pb-0">
                <div className="px-4 py-2.5 rounded-lg bg-[#0B0B0F] border border-white/[0.14] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-medium">
                      Grabando {getExportDimensions(settings.exportResolution).label} a {settings.exportFps} fps...
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-white tabular-nums">{exportState.progress}%</span>
                      <button
                        type="button"
                        onClick={handleCancelExport}
                        className="text-[#9CA3AF] hover:text-white font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 bg-[#000000] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-150"
                      style={{ width: `${exportState.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {exportState.message && !exportState.active && (
              <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-0 pb-2 lg:pb-0">
                <div className="px-4 py-2 rounded-lg bg-[#0B0B0F] border border-white/[0.08] text-xs text-[#E5E7EB] flex items-center justify-between">
                  <span>{exportState.message}</span>
                  <button
                    type="button"
                    onClick={() => setExportState((p) => ({ ...p, message: null }))}
                    className="text-[#9CA3AF] hover:text-white"
                  >
                    Ocultar
                  </button>
                </div>
              </div>
            )}

            {/* Monitor 9:16 fijo en móvil (sticky top-0 z-20) y anclado en escritorio */}
            <div className="sticky top-0 z-20 lg:static w-full flex items-center justify-center bg-[#000000] lg:bg-transparent py-3 px-4 sm:px-6 lg:p-0 lg:flex-1 lg:min-h-[340px]">
              {/* Borde inferior de separación con vidrio esmerilado sutil solo en móvil */}
              <div
                aria-hidden="true"
                className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-transparent to-[#000000]/80 backdrop-blur-sm border-b border-white/[0.10]"
              />
              <div className="relative h-[34vh] min-h-[210px] max-h-[300px] lg:h-[56vh] lg:min-h-[340px] lg:max-h-[580px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#0B0B0F] border border-white/[0.08]">
                <canvas
                  ref={canvasRef}
                  width={540}
                  height={960}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onWheel={onWheel}
                  className={`w-full h-full block ${settings.cameraMode === 'libre' ? 'cursor-grab active:cursor-grabbing' : ''}`}
                  aria-label="Vista previa vertical del corto animado 2D sobre 3D"
                />
                {settings.cameraMode === 'libre' && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-black/85 border border-white/[0.14] text-[11px] text-[#E5E7EB] whitespace-nowrap pointer-events-none">
                    Arrastra para rotar el mundo 3D
                  </div>
                )}
              </div>
            </div>

            {/* Controles de reproducción + línea de tiempo + visualizador */}
            <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-0 py-3 lg:py-0">
              <div className="bg-[#0B0B0F] border border-white/[0.08] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => seekTo(0)}
                  aria-label="Ir al inicio"
                  className="p-2 rounded-lg text-[#D4D4D8] hover:text-white hover:bg-[#111115] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(currentTime - 1 / settings.exportFps)}
                  aria-label="Fotograma anterior"
                  className="p-2 rounded-lg text-[#D4D4D8] hover:text-white hover:bg-[#111115] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                  className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-[#E5E7EB] active:scale-95 transition-all"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(currentTime + 1 / settings.exportFps)}
                  aria-label="Fotograma siguiente"
                  className="p-2 rounded-lg text-[#D4D4D8] hover:text-white hover:bg-[#111115] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="font-mono text-xs text-white tabular-nums">
                {formatTime(currentTime)} <span className="text-[#6B7280]">/ {formatTime(story.totalDuration)}</span>
                <span className="ml-2 text-[#D4D4D8]">F{Math.round(currentTime * settings.exportFps)}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSettings((p) => ({
                      ...p,
                      globalTimeControl: {
                        ...p.globalTimeControl,
                        reverse: !p.globalTimeControl.reverse,
                      },
                    }))
                  }
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono transition-colors ${
                    settings.globalTimeControl.reverse
                      ? 'bg-white/15 border-white/40 text-white'
                      : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  REV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((p) => ({
                      ...p,
                      playbackSpeed: p.playbackSpeed === 1 ? 0.5 : p.playbackSpeed === 0.5 ? 2 : 1,
                    }))
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-[#000000] border border-white/[0.08] text-xs font-mono text-[#D4D4D8] hover:text-white tabular-nums"
                >
                  {settings.playbackSpeed}×
                </button>
                <button
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, audioEnabled: !p.audioEnabled }))}
                  aria-label={settings.audioEnabled ? 'Silenciar audio' : 'Activar audio'}
                  className={`p-2 rounded-lg border transition-colors ${
                    settings.audioEnabled
                      ? 'bg-[#000000] border-white/[0.14] text-white'
                      : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF]'
                  }`}
                >
                  {settings.audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCurrentFrame}
                  aria-label="Capturar fotograma actual"
                  className="p-2 rounded-lg bg-[#000000] border border-white/[0.08] text-[#D4D4D8] hover:text-white transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Línea de tiempo segmentada con badges de tiempo/efectos */}
            <div className="space-y-1.5">
              <div className="flex gap-1 h-8 w-full">
                {story.shots.map((s, idx) => {
                  const widthPct = (s.duration / story.totalDuration) * 100;
                  const isActive = idx === activeShotInfo.index;
                  const tag = timeTag(s.timeControl);
                  const fxCount = (s.effects ?? []).filter((e) => e.enabled).length;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => seekTo(s.start + 0.05)}
                      style={{ width: `${widthPct}%` }}
                      title={`${idx + 1}. ${s.label} (${s.duration.toFixed(1)}s)`}
                      className={`h-full rounded-md px-1.5 text-[10px] font-medium truncate border transition-colors flex items-center justify-center gap-1 ${
                        isActive
                          ? 'bg-white/15 border-white/50 text-white'
                          : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      <span className="truncate">{s.label}</span>
                      {(tag || fxCount > 0) && (
                        <span className="font-mono text-[9px] text-[#E5E7EB] shrink-0">
                          {tag || `${fxCount}fx`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={story.totalDuration}
                step={0.02}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Posición de la línea de tiempo"
                className="w-full"
              />
            </div>

            <AudioVisualizer audio={audioEngine} isPlaying={isPlaying} height={32} bars={34} />
              </div>
            </div>
          </section>

        {/* Panel derecho de configuración */}
        <aside className="w-full lg:w-[420px] min-w-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#0B0B0F] p-5 lg:min-h-[calc(100vh-4rem)] shrink-0">
          {activeTab === 'historia' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Historias y configuración global</h2>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                  Elige una plantilla 9:16, sube tus propias fotos/videos o ajusta la velocidad y rampa global.
                </p>
              </div>

              <div className="space-y-2">
                {STORY_PRESETS.map((preset) => {
                  const selected = preset.id === story.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleLoadStory(preset)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#14141A] border-white/[0.45]'
                          : 'bg-[#000000] border-white/[0.08] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 transition-opacity duration-150 ${
                              selected ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                          <span className="text-sm font-semibold text-white truncate">{preset.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#D4D4D8] tabular-nums shrink-0">
                          {preset.totalDuration}s
                        </span>
                      </div>
                      <p className="text-xs text-[#9CA3AF] mt-1 pl-3.5">{preset.tagline}</p>
                    </button>
                  );
                })}
              </div>

              {/* Origen de medios: Escena 3D / Mixto / Fotos y videos */}
              <MediaUploadPanel
                sourceMode={settings.sourceMode}
                onChangeSourceMode={(mode) => setSettings((p) => ({ ...p, sourceMode: mode }))}
                media={mediaItems}
                onAddFiles={handleAddMediaFiles}
                onRemoveMedia={handleRemoveMedia}
              />

              {/* Control global de tiempo: Slow Motion / Speed / Reverse / Rampa */}
              <TimeControlWidget
                title="Tiempo global del video"
                value={settings.globalTimeControl}
                onChange={(tc) => setSettings((p) => ({ ...p, globalTimeControl: tc }))}
              />

              <div className="space-y-3 pt-3 border-t border-white/[0.08]">
                <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
                  Gancho inicial (primeros 3 segundos)
                  <input
                    type="text"
                    value={story.hookText}
                    onChange={(e) => setStory((prev) => ({ ...prev, hookText: e.target.value }))}
                    className="bg-[#000000] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </label>

                <div>
                  <span className="text-xs text-[#D4D4D8] block mb-2">Atmósfera e iluminación 3D</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(WORLD_THEMES) as WorldThemeId[]).map((id) => {
                      const t = WORLD_THEMES[id];
                      const active = story.themeId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleChangeTheme(id)}
                          className={`px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center gap-2 ${
                            active
                              ? 'bg-[#14141A] border-white/[0.45] text-white'
                              : 'bg-[#000000] border-white/[0.08] text-[#D4D4D8] hover:border-white/20'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 transition-opacity duration-150 ${
                              active ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                          <span className="truncate">{t.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/[0.08]">
                <span className="text-xs font-medium text-white block">Capas visuales</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <MonolithSwitch
                    label="Subtítulos"
                    checked={settings.showSubtitles}
                    onChange={(checked) => setSettings((p) => ({ ...p, showSubtitles: checked }))}
                  />
                  <MonolithSwitch
                    label="Gancho"
                    checked={settings.showHookBanner}
                    onChange={(checked) => setSettings((p) => ({ ...p, showHookBanner: checked }))}
                  />
                  <MonolithSwitch
                    label="Viñeta"
                    checked={settings.showVignette}
                    onChange={(checked) => setSettings((p) => ({ ...p, showVignette: checked }))}
                  />
                  <MonolithSwitch
                    label="Guías TikTok"
                    checked={settings.showSafeGuides}
                    onChange={(checked) => setSettings((p) => ({ ...p, showSafeGuides: checked }))}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'efectos' && (
            <Suspense fallback={<PanelFallback />}>
            <EffectsPanel
              scope={effectScope}
              onChangeScope={setEffectScope}
              activeShotLabel={activeShotInfo.shot.label}
              activeStack={activeEffectStack}
              presets={userPresets}
              onAddEffect={handleAddEffect}
              onToggleEffect={handleToggleEffect}
              onMoveEffect={handleMoveEffect}
              onRemoveEffect={handleRemoveEffect}
              onUpdateEffectParams={handleUpdateEffectParams}
              onClearStack={() => updateActiveStack(() => [])}
              onSavePreset={handleSavePreset}
              onApplyPreset={handleApplyPreset}
              onDeletePreset={handleDeletePreset}
            />
            </Suspense>
          )}

          {activeTab === 'personajes' && (
            <Suspense fallback={<PanelFallback />}>
            <CharacterEditor characters={story.characters} onChangeCharacter={handleChangeCharacter} />
            </Suspense>
          )}

          {activeTab === 'planos' && (
            <Suspense fallback={<PanelFallback />}>
            <ShotTimelineEditor
              shots={story.shots}
              characters={story.characters}
              activeShotIndex={activeShotInfo.index}
              onSelectShot={(idx) => {
                const s = story.shots[idx];
                if (s) seekTo(s.start + 0.05);
              }}
              onUpdateShot={handleUpdateShot}
              onUpdateShotTimeControl={handleUpdateShotTimeControl}
              onOpenShotEffects={() => {
                setEffectScope('plano');
                setActiveTab('efectos');
              }}
              onUpdatePose={handleUpdatePose}
              onPreviewSfx={handlePreviewSfx}
            />
            </Suspense>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Audio procedural en vivo</h2>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                  Síntesis de música rítmica, viento ambiental y efectos en tiempo real. Se incrusta automáticamente al exportar el video.
                </p>
              </div>

              <div className="bg-[#000000] border border-white/[0.08] rounded-xl p-4">
                <AudioVisualizer audio={audioEngine} isPlaying={isPlaying} height={64} bars={30} />
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9CA3AF] mt-2 tabular-nums">
                  <span className="text-white tabular-nums">
                    {Math.round(story.bpm * settings.globalTimeControl.speed)} BPM
                  </span>
                  <span>{settings.audioEnabled ? 'Audio activo' : 'Silenciado'}</span>
                </div>
              </div>

              <div className="space-y-4">
                <MonolithSwitch
                  label="Activar banda sonora y efectos"
                  checked={settings.audioEnabled}
                  onChange={(checked) => setSettings((p) => ({ ...p, audioEnabled: checked }))}
                />

                <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5 tabular-nums">
                  Volumen de base musical y ambiente ({Math.round(settings.musicVolume * 100)}%)
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={settings.musicVolume}
                    onChange={(e) => setSettings((p) => ({ ...p, musicVolume: Number(e.target.value) }))}
                  />
                </label>

                <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5 tabular-nums">
                  Volumen de efectos de transición ({Math.round(settings.sfxVolume * 100)}%)
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={settings.sfxVolume}
                    onChange={(e) => setSettings((p) => ({ ...p, sfxVolume: Number(e.target.value) }))}
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
                <span className="text-xs font-medium text-white block">Probar efectos de sonido</span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['impacto', 'Impacto grave', Waves],
                      ['whoosh', 'Barrido rápido', Wind],
                      ['giro', 'Giro / subida', TrendingUp],
                      ['pasos', 'Pasos', Footprints],
                      ['destello', 'Destello', Sparkles],
                    ] as const
                  ).map(([cue, label, Icon]) => {
                    const isPulsing = pulsingSfx === cue;
                    return (
                      <button
                        key={cue}
                        type="button"
                        onClick={() => {
                          handlePreviewSfx(cue);
                          setPulsingSfx(cue);
                          if (sfxPulseTimerRef.current) window.clearTimeout(sfxPulseTimerRef.current);
                          sfxPulseTimerRef.current = window.setTimeout(() => setPulsingSfx(null), 180);
                        }}
                        className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium flex items-center gap-2.5 select-none transition-[transform,opacity,border-color,background-color,color] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                          isPulsing
                            ? 'bg-[#14141A] border-white/75 text-white'
                            : 'bg-[#000000] border-white/[0.08] text-[#D4D4D8] hover:bg-[#111115] hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-opacity duration-150 ${
                            isPulsing ? 'text-white opacity-100' : 'text-[#9CA3AF] opacity-85'
                          }`}
                          strokeWidth={1.75}
                        />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <Suspense fallback={<PanelFallback />}>
            <QaPanel
              walkFrames={walkFrames}
              shotFrames={shotFrames}
              sheetUrl={sheetUrl}
              busy={qaBusy}
              onRunWalkQa={handleRunWalkQa}
              onRunShotQa={handleRunShotQa}
              onDownloadSheet={() => sheetUrl && downloadDataUrl(sheetUrl, `${story.id}_hoja_qa.jpg`)}
              onDownloadCurrentFrame={handleDownloadCurrentFrame}
            />
            </Suspense>
          )}

          {activeTab === 'android' && (
            <Suspense fallback={<PanelFallback />}>
            <AndroidAppPanel
              story={story}
              globalEffects={globalEffects}
              settings={settings}
              onOpenMobilePreview={() => setViewMode('movil')}
            />
            </Suspense>
          )}
        </aside>
      </main>

      {/* Modal de exportación 1080p / 2K y 30 / 60 fps */}
      {exportModalOpen && (
      <Suspense fallback={null}>
      <ExportModal
        open={exportModalOpen}
        resolution={settings.exportResolution}
        fps={settings.exportFps}
        audioEnabled={settings.audioEnabled}
        duration={story.totalDuration}
        onChangeResolution={(res) => setSettings((p) => ({ ...p, exportResolution: res }))}
        onChangeFps={(fps) => setSettings((p) => ({ ...p, exportFps: fps }))}
        onToggleAudio={(en) => setSettings((p) => ({ ...p, audioEnabled: en }))}
        onClose={() => setExportModalOpen(false)}
        onConfirm={handleStartExport}
      />
      </Suspense>
      )}
    </div>
  );
}

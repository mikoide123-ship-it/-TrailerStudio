export type Expression =
  | 'neutral'
  | 'feliz'
  | 'sorprendido'
  | 'determinado'
  | 'asustado'
  | 'enojado';

export type CharacterAction =
  | 'reposo'
  | 'caminar'
  | 'correr'
  | 'senalar'
  | 'celebrar'
  | 'susto';

export type HairStyle = 'corto' | 'flequillo' | 'rizado' | 'coleta' | 'gorro';

export type AccessoryStyle = 'ninguno' | 'bufanda' | 'gafas' | 'capa' | 'auriculares';

export interface CharacterConfig {
  id: string;
  name: string;
  role: string;
  skinColor: string;
  hairColor: string;
  jacketColor: string;
  pantsColor: string;
  accentColor: string;
  hairStyle: HairStyle;
  accessory: AccessoryStyle;
  scale: number;
  facing: 1 | -1;
}

export interface CharacterPose {
  x: number;
  z: number;
  facing: 1 | -1;
  action: CharacterAction;
  expression: Expression;
  talking: boolean;
  /** Velocidad de desplazamiento en unidades por segundo durante el plano */
  walkSpeed: number;
  /** Posición X objetivo si se desplaza durante el plano */
  targetX?: number;
}

export type CameraPreset =
  | 'general'
  | 'travelling'
  | 'primer_plano'
  | 'contrapicado'
  | 'orbita'
  | 'zoom_impacto'
  | 'seguimiento';

export type WorldThemeId = 'noche_neon' | 'atardecer' | 'tormenta' | 'amanecer';

export type SfxCue = 'ninguno' | 'impacto' | 'whoosh' | 'giro' | 'pasos' | 'destello';

export type TimeRampMode =
  | 'constante'
  | 'slow_en_pico'
  | 'aceleracion'
  | 'bullet_time'
  | 'ida_y_vuelta';

export interface TimeControl {
  /** Velocidad base entre 0.25x y 4x */
  speed: number;
  /** Reproducir en reversa (-1x) */
  reverse: boolean;
  /** Curva de rampa de tiempo */
  ramp: TimeRampMode;
}

export type SourceMode = 'escena_3d' | 'medios' | 'mixto';

export interface UploadedMediaItem {
  id: string;
  name: string;
  kind: 'image' | 'video';
  url: string;
  duration: number;
  element?: HTMLImageElement | HTMLVideoElement;
}

export type EffectCategory = 'neon' | 'espacial' | 'impacto' | 'ruptura';

export type EffectTypeId =
  | 'neon_trazo'
  | 'portal_energia'
  | 'collage_2x2'
  | 'tiras_horizontales'
  | 'tarjetas_3d'
  | 'tunel_3d'
  | 'glitch_rgb'
  | 'shake_ritmo'
  | 'rayos_laser'
  | 'cristal_roto'
  | 'desintegracion'
  | 'zoom_blur';

export interface EffectParams {
  intensity: number; // 0..1
  speed: number; // 0.2..3
  primaryColor: string;
  secondaryColor: string;
  thickness: number; // 0.2..2
  beatSync: boolean;
  text: string;
  showBubble: boolean;
}

export interface EffectInstance {
  id: string;
  type: EffectTypeId;
  name: string;
  category: EffectCategory;
  enabled: boolean;
  scope: 'global' | 'plano';
  params: EffectParams;
}

export interface EffectPreset {
  id: string;
  name: string;
  createdAt: number;
  effects: EffectInstance[];
}

export interface EffectCatalogEntry {
  type: EffectTypeId;
  name: string;
  shortDesc: string;
  category: EffectCategory;
  defaultParams: EffectParams;
  supportsText?: boolean;
  supportsBubble?: boolean;
}

export interface ShotDefinition {
  id: string;
  label: string;
  /** Inicio en segundos */
  start: number;
  /** Duración en segundos */
  duration: number;
  camera: CameraPreset;
  /** Subtítulo animado estilo TikTok */
  caption: string;
  /** Palabras clave que se resaltan en cian/magenta */
  emphasisColor: 'cyan' | 'magenta' | 'amber' | 'white';
  /** Personaje principal al que apunta la cámara */
  focusCharacterId: string;
  /** Efecto de sonido al iniciar el plano */
  sfx: SfxCue;
  /** Intensidad de sacudida de impacto (0 a 1) */
  shake: number;
  /** Poses de los personajes durante este plano */
  poses: Record<string, CharacterPose>;
  /** Control de velocidad/reversa propio del plano (opcional) */
  timeControl?: TimeControl;
  /** Pila de efectos propios de este plano */
  effects?: EffectInstance[];
}

export interface StoryPreset {
  id: string;
  title: string;
  tagline: string;
  hookText: string;
  themeId: WorldThemeId;
  bpm: number;
  totalDuration: number;
  characters: CharacterConfig[];
  shots: ShotDefinition[];
}

export interface WorldTheme {
  id: WorldThemeId;
  name: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  keyColor: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  lampColor: string;
  lampIntensity: number;
  waterColor: string;
  waterHighlight: string;
  particleColor: string;
  particleMode: 'ascuas' | 'luciernagas' | 'lluvia' | 'niebla';
  bridgeTint: string;
}

export type ExportResolution = '1080p' | '2k';
export type ExportFps = 30 | 60;

export interface StudioSettings {
  showSubtitles: boolean;
  showHookBanner: boolean;
  showVignette: boolean;
  showSafeGuides: boolean;
  showFilmGrain: boolean;
  audioEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  playbackSpeed: number;
  loop: boolean;
  cameraMode: 'director' | 'libre';
  exportResolution: ExportResolution;
  exportFps: ExportFps;
  sourceMode: SourceMode;
  globalTimeControl: TimeControl;
}

export interface QaFrame {
  label: string;
  time: number;
  frame: number;
  dataUrl: string;
  legDeltaLabel?: string;
}

export type StudioTab = 'historia' | 'efectos' | 'personajes' | 'planos' | 'audio' | 'qa' | 'android';

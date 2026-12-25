import React, { useState } from 'react';
import {
  Clock,
  Download,
  Film,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ProceduralAudioEngine } from '../studio/audio';
import { EFFECT_CATALOG } from '../studio/effects';
import {
  EffectInstance,
  EffectParams,
  EffectTypeId,
  ExportFps,
  ExportResolution,
  StoryPreset,
  StudioSettings,
  TimeControl,
  UploadedMediaItem,
} from '../studio/types';
import { AudioVisualizer } from './AudioVisualizer';
import { MediaUploadPanel } from './MediaUploadPanel';
import { MonolithSwitch } from './MonolithSwitch';
import { TimeControlWidget } from './TimeControlWidget';

type MobileTab = 'estudio' | 'efectos' | 'tiempo' | 'exportar';

interface AndroidMobilePreviewProps {
  monitorNode: React.ReactNode;
  audioEngine: ProceduralAudioEngine;
  isPlaying: boolean;
  story: StoryPreset;
  stories: StoryPreset[];
  settings: StudioSettings;
  globalEffects: EffectInstance[];
  mediaItems: UploadedMediaItem[];
  onTogglePlay: () => void;
  onLoadStory: (preset: StoryPreset) => void;
  onUpdateHookText: (text: string) => void;
  onChangeSourceMode: (mode: StudioSettings['sourceMode']) => void;
  onAddMediaFiles: (files: FileList) => void;
  onRemoveMedia: (id: string) => void;
  onAddEffect: (type: EffectTypeId) => void;
  onToggleEffect: (id: string) => void;
  onUpdateEffectParams: (id: string, patch: Partial<EffectParams>) => void;
  onRemoveEffect: (id: string) => void;
  onChangeGlobalTime: (tc: TimeControl) => void;
  onChangeResolution: (res: ExportResolution) => void;
  onChangeFps: (fps: ExportFps) => void;
  onToggleAudio: (enabled: boolean) => void;
  onStartExport: () => void;
  onDownloadAndroidZip: () => void;
  onOpenCodePanel: () => void;
}

export function AndroidMobilePreview({
  monitorNode,
  audioEngine,
  isPlaying,
  story,
  stories,
  settings,
  globalEffects,
  mediaItems,
  onTogglePlay,
  onLoadStory,
  onUpdateHookText,
  onChangeSourceMode,
  onAddMediaFiles,
  onRemoveMedia,
  onAddEffect,
  onToggleEffect,
  onUpdateEffectParams,
  onRemoveEffect,
  onChangeGlobalTime,
  onChangeResolution,
  onChangeFps,
  onToggleAudio,
  onStartExport,
  onDownloadAndroidZip,
  onOpenCodePanel,
}: AndroidMobilePreviewProps) {
  const [tab, setTab] = useState<MobileTab>('estudio');
  const [permissionsGranted, setPermissionsGranted] = useState(true);

  return (
    <div className="flex-1 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 px-4 py-6 max-w-6xl mx-auto w-full">
      {/* Marco interactivo estilo Android Jetpack Compose */}
      <div className="w-full max-w-[400px] h-[790px] bg-[#000000] border-[3px] border-white/[0.08] rounded-[36px] overflow-hidden flex flex-col shrink-0">
        {/* Barra de estado Android discreta */}
        <div className="h-7 px-5 flex items-center justify-between text-[11px] font-mono text-[#D4D4D8] bg-[#000000] shrink-0">
          <span>09:41</span>
          <span className="text-[10px] text-white">Android 17 · M3</span>
        </div>

        {/* Barra superior de la app (52px) */}
        <div className="h-[52px] px-4 flex items-center justify-between border-b border-white/[0.08] bg-[#000000] shrink-0">
          <span className="font-display text-base font-semibold tracking-[-0.02em] text-white truncate">
            Trailer Studio
          </span>
          <span className="font-mono text-[11px] text-white tabular-nums shrink-0">
            {settings.exportResolution === '2k' ? '2K' : '1080p'} · {settings.exportFps}fps
          </span>
        </div>

        {/* Monitor vertical 9:16 FIJO en la parte superior */}
        <div className="px-4 py-3 bg-[#000000] border-b border-white/[0.08] flex flex-col items-center gap-2 shrink-0">
          <div className="relative h-[225px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#0B0B0F] border border-white/[0.08]">
            {monitorNode}
          </div>

          <div className="w-full flex items-center gap-3 px-1">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
              className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shrink-0 active:scale-95 transition-transform"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <div className="flex-1 min-w-0">
              <AudioVisualizer audio={audioEngine} isPlaying={isPlaying} height={28} bars={24} />
            </div>
          </div>
        </div>

        {/* Área central desplazable (zona táctil del pulgar) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'estudio' && (
            <div className="space-y-4">
              {!permissionsGranted ? (
                <div className="bg-[#0B0B0F] border border-white/25 rounded-2xl p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-white">Permisos de medios requeridos</div>
                  <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                    Android 13–17 requiere <span className="font-mono text-white">READ_MEDIA_AUDIO/VIDEO/IMAGES</span> para reproducir archivos locales en ExoPlayer.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPermissionsGranted(true)}
                    className="w-full min-h-[48px] rounded-xl bg-white text-black hover:bg-[#E5E7EB] text-xs font-semibold transition-colors"
                  >
                    Conceder permisos
                  </button>
                </div>
              ) : (
                <div className="bg-[#0B0B0F] border border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">MediaSessionService activo</div>
                      <div className="text-[11px] text-[#9CA3AF] truncate">ExoPlayer 1.11.2 · Permisos OK</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPermissionsGranted(false)}
                    className="text-[10px] text-[#9CA3AF] hover:text-white shrink-0"
                  >
                    Probar
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-xs font-semibold text-white block">Proyecto activo</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {stories.map((st) => {
                    const active = st.id === story.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onLoadStory(st)}
                        className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#14141A] border-white/[0.45] text-white'
                            : 'bg-[#0B0B0F] border-white/[0.08] text-[#D4D4D8] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 transition-opacity duration-150 ${
                              active ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                          <span className="text-xs font-medium truncate">{st.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#D4D4D8] tabular-nums ml-2 shrink-0">
                          {st.totalDuration}s
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
                Gancho inicial
                <input
                  type="text"
                  value={story.hookText}
                  onChange={(e) => onUpdateHookText(e.target.value)}
                  className="min-h-[44px] bg-[#0B0B0F] border border-white/[0.08] rounded-xl px-3 text-xs text-white focus:outline-none focus:border-white/35"
                />
              </label>

              <MediaUploadPanel
                sourceMode={settings.sourceMode}
                onChangeSourceMode={onChangeSourceMode}
                media={mediaItems}
                onAddFiles={onAddMediaFiles}
                onRemoveMedia={onRemoveMedia}
              />
            </div>
          )}

          {tab === 'efectos' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-white block">
                  Pila activa ({globalEffects.length})
                </span>
                {globalEffects.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] bg-[#0B0B0F] border border-dashed border-white/[0.08] rounded-xl p-3 text-center">
                    Añade un efecto desde el catálogo inferior.
                  </p>
                ) : (
                  globalEffects.map((fx) => (
                    <div
                      key={fx.id}
                      className="bg-[#0B0B0F] border border-white/[0.08] rounded-2xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">{fx.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <input
                            type="checkbox"
                            checked={fx.enabled}
                            onChange={() => onToggleEffect(fx.id)}
                            className="w-4 h-4 accent-white"
                          />
                          <button
                            type="button"
                            onClick={() => onRemoveEffect(fx.id)}
                            aria-label="Eliminar efecto"
                            className="p-2 text-[#9CA3AF] hover:text-[#D4D4D8]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <label className="flex flex-col gap-1 text-[11px] text-[#9CA3AF]">
                        Intensidad ({Math.round(fx.params.intensity * 100)}%)
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.02"
                          value={fx.params.intensity}
                          onChange={(e) => onUpdateEffectParams(fx.id, { intensity: Number(e.target.value) })}
                        />
                      </label>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                <span className="text-xs font-semibold text-white block">Catálogo viral</span>
                {EFFECT_CATALOG.map((entry) => (
                  <div
                    key={entry.type}
                    className="bg-[#0B0B0F] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[56px]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{entry.name}</div>
                      <div className="text-[11px] text-[#9CA3AF] truncate">{entry.shortDesc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddEffect(entry.type)}
                      className="min-h-[40px] px-3 rounded-xl bg-[#111115] border border-white/[0.08] text-white text-xs font-medium flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Añadir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'tiempo' && (
            <div className="space-y-4">
              <TimeControlWidget
                title="Velocidad y rampa en ExoPlayer"
                value={settings.globalTimeControl}
                onChange={onChangeGlobalTime}
                compact
              />
              <div className="bg-[#0B0B0F] border border-white/[0.08] rounded-2xl p-3.5 text-xs text-[#9CA3AF] leading-relaxed">
                En la app Kotlin, la velocidad (0.25× a 4×) se aplica mediante{' '}
                <span className="font-mono text-white">PlaybackParameters</span> sobre la sesión activa de{' '}
                <span className="font-mono text-white">MediaSessionService</span>.
              </div>
            </div>
          )}

          {tab === 'exportar' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-white block">Resolución vertical 9:16</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeResolution('1080p')}
                    className={`min-h-[52px] rounded-2xl border text-xs font-semibold ${
                      settings.exportResolution === '1080p'
                        ? 'bg-white text-black border-white/40'
                        : 'bg-[#0B0B0F] text-white border-white/[0.08]'
                    }`}
                  >
                    1080p Full HD
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeResolution('2k')}
                    className={`min-h-[52px] rounded-2xl border text-xs font-semibold ${
                      settings.exportResolution === '2k'
                        ? 'bg-white text-black border-white/40'
                        : 'bg-[#0B0B0F] text-white border-white/[0.08]'
                    }`}
                  >
                    2K Ultra
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-white block">Tasa de fotogramas</span>
                <div className="grid grid-cols-2 gap-2">
                  {[30, 60].map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => onChangeFps(fps as ExportFps)}
                      className={`min-h-[48px] rounded-2xl border text-xs font-mono font-semibold tabular-nums ${
                        settings.exportFps === fps
                          ? 'bg-[#14141A] text-white border-white/[0.45]'
                          : 'bg-[#0B0B0F] text-[#D4D4D8] border-white/[0.08]'
                      }`}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
              </div>

              <MonolithSwitch
                label="Incluir audio"
                checked={settings.audioEnabled}
                onChange={onToggleAudio}
                className="bg-[#0B0B0F] rounded-2xl px-4"
              />

              <button
                type="button"
                onClick={onStartExport}
                className="w-full min-h-[48px] rounded-2xl accent-gradient text-white text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-[transform,opacity]"
              >
                <Download className="w-4 h-4" />
                Exportar video WebM ahora
              </button>

              <button
                type="button"
                onClick={onDownloadAndroidZip}
                className="w-full min-h-[48px] rounded-2xl bg-[#0B0B0F] border border-white/25 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:border-white/40 transition-colors"
              >
                <Download className="w-4 h-4 text-[#D4D4D8]" />
                Descargar proyecto Android (.zip)
              </button>

              <button
                type="button"
                onClick={onOpenCodePanel}
                className="w-full min-h-[48px] rounded-2xl bg-[#000000] border border-white/[0.08] text-xs text-[#D4D4D8] hover:text-white hover:border-white/20 transition-colors"
              >
                Ver código Kotlin y Jetpack Compose
              </button>
            </div>
          )}
        </div>

        {/* Barra inferior fija de 4 pestañas (estándar Android Material 3) */}
        <nav
          aria-label="Navegación móvil Android"
          className="h-16 grid grid-cols-4 items-center bg-[#0B0B0F] border-t border-white/[0.08] px-2 shrink-0"
        >
          {(
            [
              { id: 'estudio', label: 'Estudio', icon: Film },
              { id: 'efectos', label: 'Efectos', icon: Sparkles },
              { id: 'tiempo', label: 'Tiempo', icon: Clock },
              { id: 'exportar', label: 'Exportar', icon: Download },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <div
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? 'accent-gradient text-white' : 'text-[#9CA3AF]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-medium ${active ? 'text-white' : 'text-[#9CA3AF]'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Guía rápida lateral en escritorio */}
      <div className="w-full max-w-sm min-w-0 bg-[#0B0B0F] border border-white/[0.08] rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Vista previa UI/UX Android</h2>
          <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
            Simulación fiel del diseño táctil en Jetpack Compose: monitor 9:16 fijo, áreas de toque de 48 dp y barra inferior de 4 pestañas.
          </p>
        </div>

        <div className="space-y-2.5 text-xs text-[#D4D4D8] border-t border-white/[0.08] pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 min-w-0">
            <span className="text-[#9CA3AF] shrink-0">Target SDK</span>
            <span className="font-mono text-white tabular-nums break-words text-right min-w-0">
              Android 17 (API 37)
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 min-w-0">
            <span className="text-[#9CA3AF] shrink-0">Mínimo</span>
            <span className="font-mono text-white tabular-nums break-words text-right min-w-0">
              Android 8.0 (API 26)
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 min-w-0">
            <span className="text-[#9CA3AF] shrink-0">Reproducción</span>
            <span className="font-mono text-[#D4D4D8] tabular-nums break-words text-right min-w-0">
              Media3 1.11.2
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 min-w-0">
            <span className="text-[#9CA3AF] shrink-0">Arquitectura</span>
            <span className="text-white break-words text-right min-w-0">1 Activity · Compose puro</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDownloadAndroidZip}
          className="w-full min-h-[48px] rounded-xl accent-gradient text-white text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-[transform,opacity]"
        >
          <Download className="w-4 h-4" />
          Descargar proyecto Kotlin (.zip)
        </button>

        <button
          type="button"
          onClick={onOpenCodePanel}
          className="w-full min-h-[44px] rounded-xl bg-[#000000] border border-white/[0.08] text-xs text-white hover:border-white/25"
        >
          Inspeccionar archivos Android
        </button>
      </div>
    </div>
  );
}

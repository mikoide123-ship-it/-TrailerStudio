import React from 'react';
import { Film, Music, Sparkles, Subtitles, Video } from 'lucide-react';

interface TimelineTrack {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  clips: { leftPct: number; widthPct: number; title?: string; accent?: boolean }[];
}

const TIMELINE_TRACKS: TimelineTrack[] = [
  {
    id: 'video',
    label: 'Pista de video',
    icon: Video,
    clips: [
      { leftPct: 0, widthPct: 36, title: 'Escena 01 · 9:16', accent: true },
      { leftPct: 38, widthPct: 30, title: 'Plano 02' },
      { leftPct: 70, widthPct: 30, title: 'Cierre' },
    ],
  },
  {
    id: 'subtitles',
    label: 'Subtítulos',
    icon: Subtitles,
    clips: [
      { leftPct: 6, widthPct: 26, title: 'Gancho' },
      { leftPct: 42, widthPct: 24, title: 'Clímax' },
      { leftPct: 74, widthPct: 20, title: 'CTA' },
    ],
  },
  {
    id: 'fx',
    label: 'Animales & FX',
    icon: Sparkles,
    clips: [
      { leftPct: 14, widthPct: 22, title: 'Rampa 0.5×' },
      { leftPct: 48, widthPct: 26, title: 'OMNI FX', accent: true },
    ],
  },
  {
    id: 'audio',
    label: 'Música / Voz en off',
    icon: Music,
    clips: [{ leftPct: 0, widthPct: 98, title: 'Score · 118 BPM' }],
  },
];

const TIMECODE_TICKS = ['00:00', '02:30', '05:00', '07:30', '10:00'];

export function DeviceMonolith() {
  return (
    <div className="hero-layer-base relative w-full rounded-[22px] bg-[#0B0B0F] border border-white/[0.10] shadow-[0_36px_80px_-20px_rgba(0,0,0,0.95)] overflow-hidden select-none">
      {/* Subtle metallic top bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Chassis Header */}
      <div className="h-11 px-3.5 sm:px-4 border-b border-white/[0.08] bg-[#09090D] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-md bg-[#121218] border border-white/[0.12] flex items-center justify-center shrink-0">
            <Film className="w-3 h-3 text-white" strokeWidth={1.8} />
          </span>
          <span className="font-display text-[12px] font-semibold tracking-[-0.02em] text-white truncate">
            Trailer Studio
          </span>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.10] text-[10px] font-medium text-white/75 shrink-0">
            Alberto RT
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.10] font-mono text-[9px] tracking-[0.06em] text-white/80 tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
            60 FPS · 4K
          </span>
        </div>
      </div>

      {/* Viewport + Telemetry Workspace */}
      <div className="p-3.5 sm:p-4 grid grid-cols-[124px_1fr] sm:grid-cols-[148px_1fr] gap-3.5 sm:gap-4 items-center">
        {/* 9:16 Live Preview Canvas */}
        <div className="relative aspect-[9/16] w-full rounded-[14px] bg-[#050507] border border-white/[0.10] overflow-hidden flex flex-col justify-between p-2.5">
          {/* Subtle zenith cinema keylight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_22%,rgba(255,255,255,0.08),transparent_65%)]"
          />

          {/* Minimalist frame corner reticles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-white/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-white/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-white/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-white/30"
          />

          {/* Viewport top HUD */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="px-1.5 py-0.5 rounded bg-black/75 border border-white/[0.10] font-mono text-[8px] text-white/85 tabular-nums">
              9:16
            </span>
            <span className="font-mono text-[8px] text-white/55 tabular-nums">00:04</span>
          </div>

          {/* Minimalist editorial subject frame */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center gap-2">
            <div className="w-9 h-9 rounded-full border border-white/[0.18] bg-white/[0.03] flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white/85" />
            </div>
            <div className="w-12 h-px bg-white/20" />
            <span className="font-mono text-[7px] uppercase tracking-[0.2em] text-white/50">
              VISOR VIVO
            </span>
          </div>

          {/* Viewport bottom subtitle strip */}
          <div className="relative z-10 text-center">
            <span className="inline-block px-2 py-0.5 rounded bg-black/80 border border-white/[0.08] text-[8px] font-medium tracking-[0.04em] text-white/90">
              CORTE MAESTRO
            </span>
          </div>

          {/* Signal tap point on right viewport border */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full bg-white/85 border border-black"
          />
        </div>

        {/* Right Telemetry / Playback Metrics */}
        <div className="min-w-0 space-y-3 pr-1 sm:pr-4">
          <div className="space-y-1">
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
              Secuencia Maestra
            </div>
            <div className="font-display text-sm sm:text-[15px] font-semibold tracking-[-0.02em] text-white truncate">
              Reel Cinematográfico 01
            </div>
            <div className="font-mono text-[11px] text-white/75 tabular-nums">
              00:00 <span className="text-white/35">/ 10:00</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.08]">
            <div>
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/40">
                Salida
              </div>
              <div className="font-mono text-[11px] text-white/90 tabular-nums mt-0.5">
                1080×1920
              </div>
            </div>
            <div>
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/40">
                Ritmo
              </div>
              <div className="font-mono text-[11px] text-white/90 tabular-nums mt-0.5">
                118 BPM
              </div>
            </div>
          </div>

          {/* Monochrome audio level meter */}
          <div className="pt-2 border-t border-white/[0.08] space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[8px] text-white/45 tabular-nums">
              <span>AUDIO MASTER</span>
              <span>-6.0 dB</span>
            </div>
            <div className="flex items-end gap-[3px] h-5" aria-hidden="true">
              {[38, 62, 48, 86, 70, 94, 58, 76, 44, 66, 82, 52, 34, 60, 42, 28].map((pct, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-[1px] bg-white"
                  style={{
                    height: `${pct}%`,
                    opacity: i < 10 ? 0.72 - i * 0.03 : 0.24,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Multi-Track Timeline */}
      <div className="border-t border-white/[0.08] bg-[#08080C] px-3.5 sm:px-4 py-3 space-y-2">
        {/* Timecode Ruler */}
        <div className="flex items-center justify-between pl-[92px] sm:pl-[112px] font-mono text-[9px] text-white/35 tabular-nums">
          {TIMECODE_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        {/* Tracks Container with Strictly Composited Gliding Playhead */}
        <div className="relative space-y-1.5">
          {/* Playhead overlay bounded to track columns */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[92px] sm:left-[112px] right-0 z-20 overflow-hidden"
          >
            <div className="hero-playhead-runner absolute inset-0">
              <div className="relative h-full w-px bg-white/90">
                <span className="absolute -top-1 -left-[3px] w-[7px] h-[5px] rounded-[1px] bg-white" />
              </div>
            </div>
          </div>

          {TIMELINE_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.id}
                className="group flex items-center gap-2 h-6 rounded-md transition-colors duration-150 hover:bg-white/[0.03]"
              >
                {/* Track Label */}
                <div className="w-[84px] sm:w-[104px] shrink-0 flex items-center gap-1.5 text-[10px] text-white/60 group-hover:text-white/90 transition-colors truncate">
                  <Icon className="w-3 h-3 shrink-0 text-white/45 group-hover:text-white/80" strokeWidth={1.7} />
                  <span className="truncate">{track.label}</span>
                </div>

                {/* Track Lane */}
                <div className="relative flex-1 h-full rounded-[5px] bg-[#0D0D12] border border-white/[0.06] group-hover:border-white/[0.14] transition-colors overflow-hidden">
                  {track.clips.map((clip, idx) => (
                    <div
                      key={idx}
                      className={`absolute top-[2px] bottom-[2px] rounded-[3px] px-1.5 flex items-center overflow-hidden border transition-colors ${
                        clip.accent
                          ? 'bg-white/[0.10] border-white/[0.22]'
                          : 'bg-[#15151D] border-white/[0.08]'
                      }`}
                      style={{
                        left: `${clip.leftPct}%`,
                        width: `${clip.widthPct}%`,
                      }}
                    >
                      {clip.title && (
                        <span className="font-mono text-[8px] text-white/75 truncate">
                          {clip.title}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

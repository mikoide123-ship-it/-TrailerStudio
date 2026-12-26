import React, { useRef } from 'react';
import {
  ChevronRight,
  Clapperboard,
  Cloud,
  Plus,
} from 'lucide-react';
import { Hero3DStage } from './hero/Hero3DStage';
import {
  DEFAULT_HERO_SELECTION,
  HeroLaunchPreset,
  HeroLaunchSelection,
} from './hero/heroPreset';

interface HomeLandingProps {
  onCreateTrailer: (preset: HeroLaunchPreset) => void;
  onOpenProject: (preset: HeroLaunchPreset) => void;
  clipCount?: number;
  durationLabel?: string;
}

export function HomeLanding({
  onCreateTrailer,
  onOpenProject,
  clipCount = 0,
  durationLabel = '00:00',
}: HomeLandingProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const selectionRef = useRef<HeroLaunchSelection>(DEFAULT_HERO_SELECTION);

  const handleSelectionChange = (selection: HeroLaunchSelection) => {
    selectionRef.current = selection;
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] flex flex-col overflow-x-clip selection:bg-white/20 selection:text-white">
      {/* Header minimalista: marca a la izquierda e ícono de utilidad a la derecha */}
      <header className="w-full max-w-7xl mx-auto h-16 px-5 sm:px-8 flex items-center justify-between border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5 select-none">
          <img
            src="/app-icon.png"
            alt="Trailer Studio"
            width={28}
            height={28}
            className="w-7 h-7 rounded-lg border border-white/[0.12] object-cover shrink-0"
          />
          <span className="font-display text-[15px] sm:text-base font-semibold tracking-[-0.02em] text-white">
            Trailer Studio
          </span>
        </div>

        <button
          type="button"
          aria-label="Estado de sincronización local"
          title="Guardado local activo"
          className="w-12 h-12 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#9CA3AF] hover:text-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition-[transform,color,background-color,border-color] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Cloud className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 flex flex-col">
        {/* 12-Column Hero Grid aligned to 8pt spatial system */}
        <section
          ref={heroSectionRef}
          className="w-full pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left (5 cols): Editorial Headline & Muted White Subtitle */}
            <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
              <h1 className="font-display text-[2.35rem] sm:text-[3.15rem] xl:text-[3.6rem] leading-[1.04] tracking-[-0.03em] font-semibold text-white">
                <span className="block">Da vida a tus</span>
                <span
                  className="block bg-clip-text text-transparent"
                  style={{
                    backgroundImage: 'linear-gradient(90deg, #4D8EFF 0%, #8B5CF6 100%)',
                  }}
                >
                  ideas cinematográficas
                </span>
                <span className="block text-white/95">en vertical 9:16</span>
              </h1>

              <p className="mt-6 text-[15px] sm:text-base leading-relaxed text-[rgba(255,255,255,0.68)] max-w-md">
                Diseña, dirige y exporta reels verticales 9:16 con precisión de estudio desde un entorno minimalista.
              </p>
            </div>

            {/* Right (7 cols): Optically Centered 3D Hero Stage */}
            <div className="lg:col-span-7 flex items-center justify-center min-w-0">
              <Hero3DStage
                onRender={(selection) => {
                  selectionRef.current = selection;
                  onCreateTrailer({ ...selection, entryAction: 'render' });
                }}
                onSelectionChange={handleSelectionChange}
                pointerContainerRef={heroSectionRef}
              />
            </div>
          </div>

          {/* Centered Bottom Anchor: Supporting Caption + Primary White Pill CTA */}
          <div className="mt-10 sm:mt-14 lg:mt-16 flex flex-col items-center text-center">
            <p className="text-xs sm:text-[13px] text-white/55 tracking-[0.01em] max-w-md">
              Motor 9:16 a 60 fps con transiciones OMNI y exportación directa desde el navegador.
            </p>

            <button
              type="button"
              onClick={() =>
                onCreateTrailer({ ...selectionRef.current, entryAction: 'create' })
              }
              className="mt-4 inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full bg-[#FFFFFF] text-[#000000] text-[14px] font-semibold tracking-[-0.01em] transition-[transform,background-color] duration-150 hover:bg-[#E5E7EB] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <span aria-hidden="true" className="text-[15px] leading-none">
                ✦
              </span>
              <span>Crear mi tráiler</span>
            </button>
          </div>
        </section>

        {/* Sección Proyectos recientes */}
        <section className="w-full max-w-xl mx-auto pt-4 pb-16 sm:pb-24">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#9CA3AF]">
              Proyectos recientes
            </h2>

            <button
              type="button"
              onClick={() =>
                onCreateTrailer({ ...selectionRef.current, entryAction: 'new' })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] sm:min-h-[36px] px-3.5 rounded-full border border-white/[0.10] bg-transparent text-[12px] font-medium text-[#D4D4D8] hover:text-white hover:border-white/25 hover:bg-white/[0.04] transition-[transform,color,background-color,border-color] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Nuevo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenProject({ ...selectionRef.current, entryAction: 'project' })
            }
            className="group w-full min-h-[72px] text-left flex items-center gap-4 p-3.5 sm:p-4 rounded-2xl bg-[#0B0B0F] border border-white/[0.08] hover:bg-[#111115] hover:border-white/[0.16] transition-[transform,background-color,border-color] duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            {/* Thumbnail / preview 9:16 */}
            <div className="w-11 sm:w-12 aspect-[9/16] shrink-0 rounded-lg bg-[#111115] border border-white/[0.10] flex items-center justify-center relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.08),transparent_70%)]"
              />
              <Clapperboard
                className="w-4 h-4 text-[#E5E7EB] relative z-10"
                strokeWidth={1.6}
              />
            </div>

            {/* Información principal y metadatos */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-display text-[15px] sm:text-base font-medium tracking-[-0.01em] text-white truncate">
                  Nuevo Reel 9:16
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-white/[0.14] bg-white/[0.04] font-mono text-[10px] font-medium tracking-[0.06em] text-[#E5E7EB]">
                  ACTIVO
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#9CA3AF] tabular-nums">
                {clipCount} clips · {durationLabel}
              </p>
            </div>

            <ChevronRight
              className="w-4 h-4 text-[#6B7280] group-hover:text-white group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0"
              strokeWidth={1.75}
            />
          </button>
        </section>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { ArrowLeftRight, ArrowRight, Cpu, Layers } from 'lucide-react';
import {
  DEFAULT_HERO_SELECTION,
  HeroEngineMode,
  HeroLaunchSelection,
  HeroTransitionMode,
} from './heroPreset';

interface TransitionSatelliteCardProps {
  onRender: (selection: HeroLaunchSelection) => void;
  onSelectionChange?: (selection: HeroLaunchSelection) => void;
}

const TRANSITION_MODES: readonly HeroTransitionMode[] = ['Time Machine', 'Match Cut', 'Hyper-Zoom'];
const ENGINE_MODES: readonly HeroEngineMode[] = ['OMNI Flow · 60fps', 'Neural Blend'];

/**
 * Elevated front Z-layer satellite panel (translateZ(72px)) with disciplined
 * glassmorphism (backdrop-filter: blur(18px), rgba(16, 17, 24, 0.78)) casting
 * realistic depth shadow onto DeviceMonolith.
 */
export function TransitionSatelliteCard({ onRender, onSelectionChange }: TransitionSatelliteCardProps) {
  const [selectedTransition, setSelectedTransition] = useState<HeroTransitionMode>(
    DEFAULT_HERO_SELECTION.transition,
  );
  const [selectedEngine, setSelectedEngine] = useState<HeroEngineMode>(
    DEFAULT_HERO_SELECTION.engine,
  );

  const handleTransitionSelect = (mode: HeroTransitionMode) => {
    setSelectedTransition(mode);
    onSelectionChange?.({ transition: mode, engine: selectedEngine });
  };

  const handleEngineSelect = (engine: HeroEngineMode) => {
    setSelectedEngine(engine);
    onSelectionChange?.({ transition: selectedTransition, engine });
  };

  return (
    <div
      className="hero-layer-front relative w-full max-w-[292px] sm:max-w-[276px] rounded-[20px] border border-white/[0.12] p-4 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.9),0_12px_28px_-6px_rgba(0,0,0,0.72)] select-none"
      style={{
        backgroundColor: 'rgba(16, 17, 24, 0.78)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
      }}
    >
      {/* Top hairline specular edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Left-side connection socket aligning with CircuitConnectors */}
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute -left-1.5 top-[42%] w-3 h-3 rounded-full bg-[#0B0B0F] border border-white/45"
      />

      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/50">
            Módulo de Corte
          </div>
          <h3 className="font-display text-[13px] font-semibold tracking-[-0.02em] text-white truncate">
            Estudio de Transición OMNI
          </h3>
        </div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.12] font-mono text-[9px] text-white/80 shrink-0">
          OMNI
        </span>
      </div>

      {/* A/B Frame Comparison (Head Frame <-> Tail Frame) */}
      <div className="mt-3 flex items-center gap-2">
        <div className="flex-1 rounded-xl bg-[#07070B]/90 border border-white/[0.08] p-2 space-y-1.5">
          <div className="relative aspect-[4/3] rounded-md bg-[#0E0E15] border border-white/[0.06] overflow-hidden flex items-center justify-center">
            <div className="w-6 h-6 rounded-full border border-white/25 bg-white/[0.05]" />
            <span className="absolute bottom-1 right-1 font-mono text-[8px] text-white/60 tabular-nums">
              04.2s
            </span>
          </div>
          <div className="font-mono text-[9px] text-white/75 text-center truncate">
            Head Frame
          </div>
        </div>

        <div
          aria-hidden="true"
          className="w-6 h-6 rounded-full bg-white/[0.06] border border-white/[0.14] flex items-center justify-center shrink-0"
        >
          <ArrowLeftRight className="w-3 h-3 text-white/80" strokeWidth={1.75} />
        </div>

        <div className="flex-1 rounded-xl bg-[#07070B]/90 border border-white/[0.08] p-2 space-y-1.5">
          <div className="relative aspect-[4/3] rounded-md bg-[#11121A] border border-white/[0.08] overflow-hidden flex items-center justify-center">
            <div className="w-6 h-6 rounded-md rotate-45 border border-white/30 bg-white/[0.06]" />
            <span className="absolute bottom-1 right-1 font-mono text-[8px] text-white/60 tabular-nums">
              04.8s
            </span>
          </div>
          <div className="font-mono text-[9px] text-white/75 text-center truncate">
            Tail Frame
          </div>
        </div>
      </div>

      {/* Transition Selector (Time Machine) */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-white/55">
          <span className="inline-flex items-center gap-1">
            <Layers className="w-3 h-3" strokeWidth={1.7} />
            Transición
          </span>
          <span className="font-mono text-[9px] text-white/70 tabular-nums">0.6s</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {TRANSITION_MODES.map((mode) => {
            const active = mode === selectedTransition;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => handleTransitionSelect(mode)}
                className={`min-h-[48px] md:min-h-[30px] px-1.5 rounded-lg border text-[10px] font-medium truncate transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  active
                    ? 'bg-white/[0.12] border-white/[0.35] text-white'
                    : 'bg-[#09090E]/75 border-white/[0.08] text-white/55 hover:text-white/90 hover:border-white/20'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Engine Selector */}
      <div className="mt-2.5 space-y-1.5">
        <div className="inline-flex items-center gap-1 text-[10px] text-white/55">
          <Cpu className="w-3 h-3" strokeWidth={1.7} />
          Motor
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {ENGINE_MODES.map((engine) => {
            const active = engine === selectedEngine;
            return (
              <button
                key={engine}
                type="button"
                onClick={() => handleEngineSelect(engine)}
                className={`min-h-[48px] md:min-h-[30px] px-2 rounded-lg border font-mono text-[9px] tabular-nums truncate transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  active
                    ? 'bg-white/[0.10] border-white/[0.30] text-white'
                    : 'bg-[#09090E]/75 border-white/[0.08] text-white/50 hover:text-white/85'
                }`}
              >
                {engine}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action CTA with Controlled Blue-to-Violet Accent */}
      <button
        type="button"
        onClick={() =>
          onRender({
            transition: selectedTransition,
            engine: selectedEngine,
          })
        }
        className="group mt-3.5 w-full min-h-[48px] md:min-h-[40px] px-4 rounded-xl text-[12px] font-semibold text-white tracking-[-0.01em] flex items-center justify-center gap-2 transition-[transform,opacity] duration-150 hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]"
        style={{
          backgroundImage: 'linear-gradient(90deg, #4D8EFF 0%, #8B5CF6 100%)',
        }}
      >
        <span>Render</span>
        <ArrowRight
          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={2.2}
        />
      </button>
    </div>
  );
}

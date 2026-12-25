import React, { useEffect, useRef } from 'react';
import { CircuitConnectors } from './CircuitConnectors';
import { DeviceMonolith } from './DeviceMonolith';
import { HeroLaunchSelection } from './heroPreset';
import { TransitionSatelliteCard } from './TransitionSatelliteCard';

interface Hero3DStageProps {
  onRender: (selection: HeroLaunchSelection) => void;
  onSelectionChange?: (selection: HeroLaunchSelection) => void;
  pointerContainerRef?: React.RefObject<HTMLElement | null>;
}

const AMBIENT_DUST = [
  { cx: 64, cy: 52, r: 1.3, o: 0.32 },
  { cx: 188, cy: 28, r: 1.0, o: 0.22 },
  { cx: 342, cy: 46, r: 1.5, o: 0.26 },
  { cx: 512, cy: 76, r: 1.1, o: 0.28 },
  { cx: 88, cy: 336, r: 1.2, o: 0.24 },
  { cx: 296, cy: 382, r: 1.4, o: 0.20 },
  { cx: 478, cy: 348, r: 1.1, o: 0.30 },
  { cx: 562, cy: 224, r: 1.2, o: 0.22 },
];

/**
 * Isolated 3D perspective hero stage with damped spring pointer tracking
 * and idle breathing float. Mutates CSS custom properties directly on refs
 * inside requestAnimationFrame for sustained 60 fps and zero React re-renders.
 */
export function Hero3DStage({
  onRender,
  onSelectionChange,
  pointerContainerRef,
}: Hero3DStageProps) {
  const stageRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stageEl = stageRootRef.current;
    if (!stageEl) return;

    const listenEl = pointerContainerRef?.current ?? stageEl;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Mutable physics state (zero React state updates)
    let targetRx = 0;
    let targetRy = 0;
    let targetPx = 0;
    let targetPy = 0;
    let pointerActive = false;

    let currentRx = 0;
    let currentRy = 0;
    let currentPx = 0;
    let currentPy = 0;
    let currentFloat = 0;

    let rafId = 0;
    let isRunning = false;
    let isInViewport = true;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resetStaticPose = () => {
      stageEl.style.setProperty('--hero-rx', '0deg');
      stageEl.style.setProperty('--hero-ry', '0deg');
      stageEl.style.setProperty('--hero-px', '0px');
      stageEl.style.setProperty('--hero-py', '0px');
      stageEl.style.setProperty('--hero-float', '0px');
    };

    const stopLoop = () => {
      if (isRunning) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        isRunning = false;
      }
    };

    const startLoop = () => {
      if (isRunning || document.visibilityState === 'hidden' || !isInViewport || motionQuery.matches) {
        return;
      }
      lastTime = performance.now();
      isRunning = true;
      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || motionQuery.matches || !isInViewport) return;
      const rect = listenEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

      pointerActive = true;
      // Max +/- 6 deg offset
      targetRy = nx * 6;
      targetRx = -ny * 6;
      // Differential micro-parallax base vector
      targetPx = nx * 10;
      targetPy = ny * 7;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      targetRx = 0;
      targetRy = 0;
      targetPx = 0;
      targetPy = 0;
    };

    const tick = (now: number) => {
      if (!isRunning || document.visibilityState === 'hidden' || !isInViewport || motionQuery.matches) {
        stopLoop();
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Subtle organic idle float (damps gently while actively steering)
      const idleScale = pointerActive ? 0.35 : 1;
      const desiredFloat = Math.sin(elapsed * 1.25) * 4.5 * idleScale;
      const desiredRx = pointerActive ? targetRx : Math.cos(elapsed * 0.85) * 0.85;
      const desiredRy = pointerActive ? targetRy : Math.sin(elapsed * 0.7) * 1.1;

      // Frame-rate independent spring smoothing
      const damp = 1 - Math.exp(-7.2 * dt);
      currentRx += (desiredRx - currentRx) * damp;
      currentRy += (desiredRy - currentRy) * damp;
      currentPx += (targetPx - currentPx) * damp;
      currentPy += (targetPy - currentPy) * damp;
      currentFloat += (desiredFloat - currentFloat) * damp;

      stageEl.style.setProperty('--hero-rx', `${currentRx.toFixed(3)}deg`);
      stageEl.style.setProperty('--hero-ry', `${currentRy.toFixed(3)}deg`);
      stageEl.style.setProperty('--hero-px', `${currentPx.toFixed(2)}px`);
      stageEl.style.setProperty('--hero-py', `${currentPy.toFixed(2)}px`);
      stageEl.style.setProperty('--hero-float', `${currentFloat.toFixed(2)}px`);

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        stopLoop();
        resetStaticPose();
      } else {
        startLoop();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewport = entry ? entry.isIntersecting : true;
          if (isInViewport) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(stageEl);
    }

    listenEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    listenEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    if (motionQuery.matches) {
      resetStaticPose();
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      observer?.disconnect();
      listenEl.removeEventListener('pointermove', handlePointerMove);
      listenEl.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [pointerContainerRef]);

  return (
    <div
      ref={stageRootRef}
      className="relative w-full max-w-[660px] mx-auto py-4 sm:py-6 md:py-8"
      aria-label="Escenario interactivo 3D de Trailer Studio"
    >
      {/* Single low-opacity volumetric radial haze (Gemini blue #4D8EFF -> soft violet #8B5CF6, max 0.14) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 sm:-inset-10 rounded-full opacity-[0.14] blur-3xl"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 58% at 54% 48%, #4D8EFF 0%, #8B5CF6 48%, transparent 76%)',
        }}
      />

      {/* Ultra-subtle ambient dust particles with differential parallax */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 420"
        className="hero-dust-layer pointer-events-none absolute inset-0 w-full h-full"
      >
        {AMBIENT_DUST.map((dot, idx) => (
          <circle key={idx} cx={dot.cx} cy={dot.cy} r={dot.r} fill="#FFFFFF" opacity={dot.o} />
        ))}
      </svg>

      {/* Perspective & True Z-Plane Stage */}
      <div className="hero-3d-perspective relative w-full">
        <div className="hero-3d-plane relative w-full md:pr-24 lg:pr-28">
          {/* Base Z-Plane (0px): Primary Device Chassis */}
          <DeviceMonolith />

          {/* Mid Z-Plane (32px): Dynamic SVG Circuit Filaments & Energy Pulses */}
          <CircuitConnectors />

          {/* Front Z-Plane (72px): Floating Glassmorphic OMNI Transition Satellite Card */}
          <div
            className="mt-4 flex justify-center md:mt-0 md:block md:absolute md:right-0 md:top-[18%] z-30"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <TransitionSatelliteCard
              onRender={onRender}
              onSelectionChange={onSelectionChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

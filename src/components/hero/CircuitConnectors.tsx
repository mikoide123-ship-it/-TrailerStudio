import React from 'react';

/**
 * Mid Z-plane vector SVG overlay (translateZ(32px)) with hairline circuit filaments
 * and strictly composited stroke-dashoffset traveling energy pulses connecting the
 * 9:16 preview viewport to the central node of TransitionSatelliteCard.
 */
export function CircuitConnectors() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 420"
      fill="none"
      preserveAspectRatio="none"
      className="hero-layer-mid pointer-events-none hidden md:block absolute inset-0 w-full h-full overflow-visible"
    >
      <defs>
        <linearGradient id="omni-pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4D8EFF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Primary filament: 9:16 viewport right edge -> OMNI satellite central left node */}
      <path
        d="M 176 142 L 246 142 L 274 170 L 352 170"
        stroke="rgba(255, 255, 255, 0.14)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 176 142 L 246 142 L 274 170 L 352 170"
        stroke="url(#omni-pulse-gradient)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={320}
        className="hero-circuit-pulse"
      />

      {/* Secondary lower telemetry filament */}
      <path
        d="M 176 176 L 230 176 L 262 204 L 352 204"
        stroke="rgba(255, 255, 255, 0.10)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 176 176 L 230 176 L 262 204 L 352 204"
        stroke="url(#omni-pulse-gradient)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={320}
        className="hero-circuit-pulse-delayed"
      />

      {/* Origin anchor nodes on 9:16 preview viewport */}
      <circle cx="176" cy="142" r="3" fill="#0B0B0F" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <circle cx="176" cy="176" r="2.25" fill="#0B0B0F" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />

      {/* Central destination node on TransitionSatelliteCard */}
      <circle cx="352" cy="170" r="6" fill="rgba(77, 142, 255, 0.14)" />
      <circle cx="352" cy="170" r="3" fill="#FFFFFF" />
      <circle cx="352" cy="204" r="2.25" fill="rgba(255,255,255,0.65)" />
    </svg>
  );
}

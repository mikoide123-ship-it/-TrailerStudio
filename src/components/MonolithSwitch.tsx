import React from 'react';

interface MonolithSwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

/**
 * Minimalist dark Material 3 toggle switch with a minimum 48px touch target
 * and GPU-composited transform/opacity transitions.
 */
export function MonolithSwitch({ label, checked, onChange, className = '' }: MonolithSwitchProps) {
  return (
    <label
      className={`min-h-[48px] flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#000000] border border-white/[0.08] hover:border-white/20 cursor-pointer select-none transition-colors ${className}`}
    >
      <span className="text-xs font-medium text-[#E5E7EB] leading-snug">{label}</span>

      <span className="relative inline-flex items-center shrink-0">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        {/* Track */}
        <span
          aria-hidden="true"
          className="relative w-11 h-6 rounded-full bg-[#16161B] border border-white/[0.16] peer-focus-visible:ring-2 peer-focus-visible:ring-white/80 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black"
        >
          {/* Active white fill layer animated purely with opacity */}
          <span
            className={`absolute inset-0 rounded-full bg-white transition-opacity duration-200 ease-out ${
              checked ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {/* Thumb animated purely with transform and opacity */}
          <span
            className={`absolute top-1/2 left-[3px] -translate-y-1/2 w-4 h-4 rounded-full transition-[transform,opacity] duration-200 ease-out will-change-transform ${
              checked
                ? 'translate-x-[20px] bg-black opacity-100'
                : 'translate-x-0 bg-[#9CA3AF] opacity-90'
            }`}
          />
        </span>
      </span>
    </label>
  );
}

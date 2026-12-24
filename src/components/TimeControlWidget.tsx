import { RotateCcw } from 'lucide-react';
import { DEFAULT_TIME_CONTROL, TIME_RAMP_LABELS } from '../studio/effects';
import { TimeControl, TimeRampMode } from '../studio/types';

interface TimeControlWidgetProps {
  title: string;
  value: TimeControl;
  onChange: (next: TimeControl) => void;
  compact?: boolean;
}

const SPEED_PRESETS = [0.25, 0.5, 1, 2, 4];

export function TimeControlWidget({ title, value, onChange, compact }: TimeControlWidgetProps) {
  return (
    <div className="bg-[#0B0B0E] border border-[#262632] rounded-xl p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-white">{title}</span>
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_TIME_CONTROL })}
          className="text-[11px] text-[#9CA3AF] hover:text-[#00E5FF] flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          Normal
        </button>
      </div>

      {/* Presets rápidos Slow Motion / Normal / Speed */}
      <div className="grid grid-cols-5 gap-1">
        {SPEED_PRESETS.map((s) => {
          const active = Math.abs(value.speed - s) < 0.01;
          return (
            <button
              key={s}
              type="button"
              onClick={() => onChange({ ...value, speed: s })}
              className={`py-1.5 rounded-md text-[11px] font-mono tabular-nums transition-colors border ${
                active
                  ? s < 1
                    ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] font-semibold'
                    : s > 1
                      ? 'bg-[#FF007F]/20 border-[#FF007F] text-[#FF9BCB] font-semibold'
                      : 'bg-[#1B1B23] border-[#3A3A4A] text-white'
                  : 'bg-[#14141A] border-[#262632] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {s}×
            </button>
          );
        })}
      </div>

      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
        <label className="text-[11px] text-[#C7CCD8] flex flex-col gap-1">
          Curva / Rampa
          <select
            value={value.ramp}
            onChange={(e) => onChange({ ...value, ramp: e.target.value as TimeRampMode })}
            className="bg-[#14141A] border border-[#262632] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
          >
            {(Object.keys(TIME_RAMP_LABELS) as TimeRampMode[]).map((k) => (
              <option key={k} value={k}>
                {TIME_RAMP_LABELS[k]}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => onChange({ ...value, reverse: !value.reverse })}
          className={`self-end py-1.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
            value.reverse
              ? 'bg-[#FF007F]/20 border-[#FF007F] text-white'
              : 'bg-[#14141A] border-[#262632] text-[#C7CCD8] hover:text-white'
          }`}
        >
          {value.reverse ? 'Reversa activa (−1×)' : 'Reversa desactivada'}
        </button>
      </div>
    </div>
  );
}

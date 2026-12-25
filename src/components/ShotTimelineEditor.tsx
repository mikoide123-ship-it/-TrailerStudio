import { Volume2, Wand2 } from 'lucide-react';
import { DEFAULT_TIME_CONTROL } from '../studio/effects';
import { CAMERA_LABELS } from '../studio/stories';
import {
  CameraPreset,
  CharacterAction,
  CharacterConfig,
  CharacterPose,
  Expression,
  SfxCue,
  ShotDefinition,
  TimeControl,
} from '../studio/types';
import { TimeControlWidget } from './TimeControlWidget';

interface ShotTimelineEditorProps {
  shots: ShotDefinition[];
  characters: CharacterConfig[];
  activeShotIndex: number;
  onSelectShot: (index: number) => void;
  onUpdateShot: (index: number, patch: Partial<ShotDefinition>) => void;
  onUpdateShotTimeControl: (index: number, tc: TimeControl) => void;
  onOpenShotEffects: () => void;
  onUpdatePose: (shotIndex: number, charId: string, patch: Partial<CharacterPose>) => void;
  onPreviewSfx: (cue: SfxCue) => void;
}

const SFX_OPTIONS: { value: SfxCue; label: string }[] = [
  { value: 'impacto', label: 'Impacto grave' },
  { value: 'whoosh', label: 'Barrido (Whoosh)' },
  { value: 'giro', label: 'Elevación / Giro' },
  { value: 'pasos', label: 'Pasos' },
  { value: 'destello', label: 'Destello' },
  { value: 'ninguno', label: 'Silencio' },
];

const ACTION_OPTIONS: { value: CharacterAction; label: string }[] = [
  { value: 'reposo', label: 'Reposo' },
  { value: 'caminar', label: 'Caminar' },
  { value: 'correr', label: 'Correr' },
  { value: 'senalar', label: 'Señalar' },
  { value: 'celebrar', label: 'Celebrar' },
  { value: 'susto', label: 'Susto' },
];

const EXPRESSION_OPTIONS: { value: Expression; label: string }[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'feliz', label: 'Feliz' },
  { value: 'sorprendido', label: 'Sorprendido' },
  { value: 'determinado', label: 'Determinado' },
  { value: 'asustado', label: 'Asustado' },
  { value: 'enojado', label: 'Enojado' },
];

export function ShotTimelineEditor({
  shots,
  characters,
  activeShotIndex,
  onSelectShot,
  onUpdateShot,
  onUpdateShotTimeControl,
  onOpenShotEffects,
  onUpdatePose,
  onPreviewSfx,
}: ShotTimelineEditorProps) {
  const shot = shots[activeShotIndex] ?? shots[0];
  if (!shot) return null;

  const totalDuration = shots.reduce((sum, item) => sum + item.duration, 0) || 1;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Planos y coreografía</h2>
        <p className="text-xs text-[#9CA3AF] mt-1">
          Edita la cámara, los subtítulos y el movimiento de cada plano para maximizar la retención vertical.
        </p>
      </div>

      {/* Lista de planos */}
      <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto pr-1">
        {shots.map((s, idx) => {
          const isActive = idx === activeShotIndex;
          const durationPct = Math.max(4, Math.min(100, (s.duration / totalDuration) * 100));
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectShot(idx)}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors ${
                isActive
                  ? 'bg-[#14141A] border-white/[0.45] text-white'
                  : 'bg-[#000000] border-white/[0.08] text-[#D4D4D8] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span className="text-xs font-medium truncate tabular-nums">
                    {idx + 1}. {s.label}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#9CA3AF] tabular-nums shrink-0 ml-2">
                  {s.start.toFixed(1)}s · {s.duration.toFixed(1)}s
                </span>
              </div>
              <div className="mt-2 pl-3.5">
                <div className="w-full h-[2px] rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-opacity duration-150 ${
                      isActive ? 'bg-white opacity-95' : 'bg-white/35 opacity-80'
                    }`}
                    style={{ width: `${durationPct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Control temporal y efectos de este plano */}
      <TimeControlWidget
        title={`Tiempo en "${shot.label}"`}
        value={shot.timeControl ?? DEFAULT_TIME_CONTROL}
        onChange={(tc) => onUpdateShotTimeControl(activeShotIndex, tc)}
        compact
      />

      <button
        type="button"
        onClick={onOpenShotEffects}
        className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#111115] border border-white/[0.14] text-xs font-medium text-white hover:border-white/30 flex items-center justify-center gap-2 transition-colors tabular-nums"
      >
        <Wand2 className="w-3.5 h-3.5 text-[#D4D4D8]" />
        Editar efectos de este plano ({(shot.effects ?? []).filter((e) => e.enabled).length} activos)
      </button>

      {/* Subtítulo y cámara del plano activo */}
      <div className="space-y-4 pt-3 border-t border-white/[0.08]">
        <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
          Subtítulo dinámico del plano
          <textarea
            rows={2}
            value={shot.caption}
            onChange={(e) => onUpdateShot(activeShotIndex, { caption: e.target.value })}
            className="bg-[#000000] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/35 resize-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
            Movimiento de cámara
            <select
              value={shot.camera}
              onChange={(e) => onUpdateShot(activeShotIndex, { camera: e.target.value as CameraPreset })}
              className="bg-[#000000] border border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-white/35"
            >
              {(Object.keys(CAMERA_LABELS) as CameraPreset[]).map((key) => (
                <option key={key} value={key}>
                  {CAMERA_LABELS[key]}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
            Enfoque principal
            <select
              value={shot.focusCharacterId}
              onChange={(e) => onUpdateShot(activeShotIndex, { focusCharacterId: e.target.value })}
              className="bg-[#000000] border border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-white/35"
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
            Color palabra activa
            <select
              value={shot.emphasisColor}
              onChange={(e) =>
                onUpdateShot(activeShotIndex, {
                  emphasisColor: e.target.value as ShotDefinition['emphasisColor'],
                })
              }
              className="bg-[#000000] border border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-white/35"
            >
              <option value="cyan">Cian neón</option>
              <option value="magenta">Magenta</option>
              <option value="amber">Ámbar</option>
              <option value="white">Blanco</option>
            </select>
          </label>

          <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5">
            Efecto de entrada
            <div className="flex items-center gap-1.5">
              <select
                value={shot.sfx}
                onChange={(e) => onUpdateShot(activeShotIndex, { sfx: e.target.value as SfxCue })}
                className="flex-1 min-w-0 bg-[#000000] border border-white/[0.08] rounded-lg px-2 py-2 text-xs text-white focus:outline-none focus:border-white/35"
              >
                {SFX_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onPreviewSfx(shot.sfx)}
                aria-label="Probar sonido"
                className="p-2 rounded-lg bg-[#000000] border border-white/[0.08] text-white hover:bg-[#111115] shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </label>
        </div>

        <label className="text-xs text-[#D4D4D8] flex flex-col gap-1.5 tabular-nums">
          Sacudida de impacto ({Math.round(shot.shake * 100)}%)
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={shot.shake}
            onChange={(e) => onUpdateShot(activeShotIndex, { shake: Number(e.target.value) })}
          />
        </label>

        {/* Poses de personajes en el plano */}
        <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
          <span className="text-xs font-medium text-white block">Actuación en este plano</span>
          {characters.map((c) => {
            const pose = shot.poses[c.id];
            if (!pose) return null;
            return (
              <div key={c.id} className="bg-[#000000] border border-white/[0.08] rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{c.name}</span>
                  <label className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
                    <input
                      type="checkbox"
                      checked={pose.talking}
                      onChange={(e) => onUpdatePose(activeShotIndex, c.id, { talking: e.target.checked })}
                      className="accent-white"
                    />
                    Hablando
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={pose.action}
                    onChange={(e) =>
                      onUpdatePose(activeShotIndex, c.id, { action: e.target.value as CharacterAction })
                    }
                    className="bg-[#0B0B0F] border border-white/[0.08] rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-white/35"
                  >
                    {ACTION_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={pose.expression}
                    onChange={(e) =>
                      onUpdatePose(activeShotIndex, c.id, { expression: e.target.value as Expression })
                    }
                    className="bg-[#0B0B0F] border border-white/[0.08] rounded-md px-2 py-1.5 text-xs text-white focus:outline-none focus:border-white/35"
                  >
                    {EXPRESSION_OPTIONS.map((ex) => (
                      <option key={ex.value} value={ex.value}>
                        {ex.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

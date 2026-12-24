import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  EFFECT_CATALOG,
  EFFECT_CATEGORY_LABELS,
} from '../studio/effects';
import {
  EffectCategory,
  EffectInstance,
  EffectParams,
  EffectPreset,
  EffectTypeId,
} from '../studio/types';

interface EffectsPanelProps {
  scope: 'global' | 'plano';
  onChangeScope: (scope: 'global' | 'plano') => void;
  activeShotLabel: string;
  activeStack: EffectInstance[];
  presets: EffectPreset[];
  onAddEffect: (type: EffectTypeId) => void;
  onToggleEffect: (id: string) => void;
  onMoveEffect: (id: string, dir: -1 | 1) => void;
  onRemoveEffect: (id: string) => void;
  onUpdateEffectParams: (id: string, patch: Partial<EffectParams>) => void;
  onClearStack: () => void;
  onSavePreset: (name: string) => void;
  onApplyPreset: (preset: EffectPreset) => void;
  onDeletePreset: (id: string) => void;
}

const FILTER_TABS: { id: 'todos' | EffectCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'neon', label: 'Neón' },
  { id: 'espacial', label: 'Espacial 3D' },
  { id: 'impacto', label: 'Impacto' },
  { id: 'ruptura', label: 'Ruptura' },
];

export function EffectsPanel({
  scope,
  onChangeScope,
  activeShotLabel,
  activeStack,
  presets,
  onAddEffect,
  onToggleEffect,
  onMoveEffect,
  onRemoveEffect,
  onUpdateEffectParams,
  onClearStack,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
}: EffectsPanelProps) {
  const [filter, setFilter] = useState<'todos' | EffectCategory>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');

  const filteredCatalog =
    filter === 'todos' ? EFFECT_CATALOG : EFFECT_CATALOG.filter((e) => e.category === filter);

  const handleSavePreset = () => {
    const trimmed = presetName.trim();
    if (!trimmed || activeStack.length === 0) return;
    onSavePreset(trimmed);
    setPresetName('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Biblioteca de efectos</h2>
        <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
          Apila varios efectos virales y edita cada capa en tiempo real sobre el corto 3D o tus fotos y videos.
        </p>
      </div>

      {/* Selector de ámbito: Todo el video vs Solo este plano */}
      <div className="flex items-center gap-1 p-1 bg-[#0B0B0E] rounded-lg border border-[#262632]">
        <button
          type="button"
          onClick={() => onChangeScope('global')}
          className={`flex-1 py-2 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            scope === 'global'
              ? 'bg-[#1B1B23] text-[#00E5FF] border border-[#00E5FF]/40'
              : 'text-[#9CA3AF] hover:text-white border border-transparent'
          }`}
        >
          Todo el video
        </button>
        <button
          type="button"
          onClick={() => onChangeScope('plano')}
          className={`flex-1 py-2 px-2.5 text-xs font-medium rounded-md transition-colors truncate ${
            scope === 'plano'
              ? 'bg-[#1B1B23] text-[#FF007F] border border-[#FF007F]/40'
              : 'text-[#9CA3AF] hover:text-white border border-transparent'
          }`}
        >
          Plano: {activeShotLabel}
        </button>
      </div>

      {/* Pila de efectos activos editable */}
      <div className="space-y-2.5 pt-2 border-t border-[#262632]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">
            Pila activa ({activeStack.length})
          </span>
          {activeStack.length > 0 && (
            <button
              type="button"
              onClick={onClearStack}
              className="text-[11px] text-[#9CA3AF] hover:text-[#FF007F] transition-colors"
            >
              Limpiar todo
            </button>
          )}
        </div>

        {activeStack.length === 0 ? (
          <div className="bg-[#0B0B0E] border border-dashed border-[#262632] rounded-lg p-3.5 text-center text-xs text-[#9CA3AF]">
            Aún no hay efectos en {scope === 'global' ? 'el video global' : 'este plano'}. Añade uno desde el catálogo inferior.
          </div>
        ) : (
          <div className="space-y-2">
            {activeStack.map((fx, idx) => {
              const catalogMeta = EFFECT_CATALOG.find((c) => c.type === fx.type);
              const isExpanded = expandedId === fx.id;
              return (
                <div
                  key={fx.id}
                  className={`bg-[#0B0B0E] border rounded-lg transition-colors ${
                    fx.enabled ? 'border-[#262632]' : 'border-[#1E1E27] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : fx.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                      )}
                      <span className="text-xs font-medium text-white truncate">{fx.name}</span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleEffect(fx.id)}
                        aria-label={fx.enabled ? 'Ocultar efecto' : 'Mostrar efecto'}
                        className={`p-1.5 rounded hover:bg-[#1B1B23] ${
                          fx.enabled ? 'text-[#00E5FF]' : 'text-[#6B7280]'
                        }`}
                      >
                        {fx.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveEffect(fx.id, -1)}
                        aria-label="Subir capa"
                        className="p-1.5 rounded text-[#9CA3AF] hover:text-white hover:bg-[#1B1B23] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeStack.length - 1}
                        onClick={() => onMoveEffect(fx.id, 1)}
                        aria-label="Bajar capa"
                        className="p-1.5 rounded text-[#9CA3AF] hover:text-white hover:bg-[#1B1B23] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveEffect(fx.id)}
                        aria-label="Eliminar efecto"
                        className="p-1.5 rounded text-[#9CA3AF] hover:text-[#FF007F] hover:bg-[#1B1B23]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-3 pb-3 pt-2 border-t border-[#1F1F29] space-y-2.5 text-[11px] text-[#C7CCD8]">
                      <label className="flex flex-col gap-1">
                        Intensidad ({Math.round(fx.params.intensity * 100)}%)
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.02"
                          value={fx.params.intensity}
                          onChange={(e) =>
                            onUpdateEffectParams(fx.id, { intensity: Number(e.target.value) })
                          }
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          Velocidad ({fx.params.speed.toFixed(1)}×)
                          <input
                            type="range"
                            min="0.3"
                            max="2.5"
                            step="0.1"
                            value={fx.params.speed}
                            onChange={(e) =>
                              onUpdateEffectParams(fx.id, { speed: Number(e.target.value) })
                            }
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          Grosor ({fx.params.thickness.toFixed(1)}×)
                          <input
                            type="range"
                            min="0.4"
                            max="2"
                            step="0.1"
                            value={fx.params.thickness}
                            onChange={(e) =>
                              onUpdateEffectParams(fx.id, { thickness: Number(e.target.value) })
                            }
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          Color principal
                          <input
                            type="color"
                            value={fx.params.primaryColor}
                            onChange={(e) =>
                              onUpdateEffectParams(fx.id, { primaryColor: e.target.value })
                            }
                            className="w-full h-7 rounded bg-[#14141A] border border-[#262632] p-0.5 cursor-pointer"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          Color secundario
                          <input
                            type="color"
                            value={fx.params.secondaryColor}
                            onChange={(e) =>
                              onUpdateEffectParams(fx.id, { secondaryColor: e.target.value })
                            }
                            className="w-full h-7 rounded bg-[#14141A] border border-[#262632] p-0.5 cursor-pointer"
                          />
                        </label>
                      </div>

                      {catalogMeta?.supportsText && (
                        <label className="flex flex-col gap-1">
                          Texto de impacto
                          <input
                            type="text"
                            value={fx.params.text}
                            onChange={(e) => onUpdateEffectParams(fx.id, { text: e.target.value })}
                            placeholder="Ej. MIRA ESTO"
                            className="bg-[#14141A] border border-[#262632] rounded-md px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                          />
                        </label>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <label className="flex items-center gap-1.5 text-[#C7CCD8]">
                          <input
                            type="checkbox"
                            checked={fx.params.beatSync}
                            onChange={(e) =>
                              onUpdateEffectParams(fx.id, { beatSync: e.target.checked })
                            }
                            className="accent-[#00E5FF]"
                          />
                          Sincronizar al beat
                        </label>

                        {catalogMeta?.supportsBubble && (
                          <label className="flex items-center gap-1.5 text-[#C7CCD8]">
                            <input
                              type="checkbox"
                              checked={fx.params.showBubble}
                              onChange={(e) =>
                                onUpdateEffectParams(fx.id, { showBubble: e.target.checked })
                              }
                              className="accent-[#FF007F]"
                            />
                            Lupa circular
                          </label>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Guardar combinación como preset */}
        {activeStack.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Nombre del preset..."
              className="flex-1 min-w-0 bg-[#0B0B0E] border border-[#262632] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            />
            <button
              type="button"
              onClick={handleSavePreset}
              disabled={!presetName.trim()}
              className="px-2.5 py-1.5 rounded-lg bg-[#1B1B23] border border-[#262632] text-xs font-medium text-[#00E5FF] hover:border-[#00E5FF]/50 flex items-center gap-1 shrink-0 disabled:opacity-40"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Guardar
            </button>
          </div>
        )}
      </div>

      {/* Presets guardados */}
      {presets.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-[#262632]">
          <span className="text-xs font-semibold text-white block">Mis presets guardados</span>
          <div className="space-y-1.5">
            {presets.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 bg-[#0B0B0E] border border-[#262632] rounded-lg px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => onApplyPreset(p)}
                  className="text-left min-w-0 flex-1"
                >
                  <span className="text-xs font-medium text-white block truncate hover:text-[#00E5FF]">
                    {p.name}
                  </span>
                  <span className="text-[10px] text-[#9CA3AF]">
                    {p.effects.length} efecto(s) · Aplicar
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePreset(p.id)}
                  aria-label="Eliminar preset"
                  className="p-1 text-[#9CA3AF] hover:text-[#FF007F]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catálogo filtrable de efectos */}
      <div className="space-y-3 pt-3 border-t border-[#262632]">
        <span className="text-xs font-semibold text-white block">Catálogo viral</span>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {FILTER_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === t.id
                  ? 'bg-[#00E5FF] text-[#0B0B0E] font-semibold'
                  : 'bg-[#0B0B0E] text-[#9CA3AF] border border-[#262632] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {filteredCatalog.map((entry) => (
            <div
              key={entry.type}
              className="flex items-start justify-between gap-3 bg-[#0B0B0E] border border-[#262632] rounded-lg p-3 hover:border-[#3A3A4A] transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">{entry.name}</div>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5 leading-snug">
                  {EFFECT_CATEGORY_LABELS[entry.category]} · {entry.shortDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddEffect(entry.type);
                }}
                className="px-2.5 py-1.5 rounded-md bg-[#1B1B23] border border-[#262632] text-[#00E5FF] hover:border-[#00E5FF] text-[11px] font-medium flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3 h-3" />
                Añadir
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

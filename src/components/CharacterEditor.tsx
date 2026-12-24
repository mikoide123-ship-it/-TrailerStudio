import { useEffect, useRef, useState } from 'react';
import { drawCartoonCharacter } from '../studio/cast';
import { AccessoryStyle, CharacterAction, CharacterConfig, Expression, HairStyle } from '../studio/types';

interface CharacterEditorProps {
  characters: CharacterConfig[];
  onChangeCharacter: (id: string, patch: Partial<CharacterConfig>) => void;
}

const HAIR_OPTIONS: { value: HairStyle; label: string }[] = [
  { value: 'corto', label: 'Corto' },
  { value: 'flequillo', label: 'Flequillo' },
  { value: 'rizado', label: 'Rizado' },
  { value: 'coleta', label: 'Coleta' },
  { value: 'gorro', label: 'Gorro' },
];

const ACCESSORY_OPTIONS: { value: AccessoryStyle; label: string }[] = [
  { value: 'ninguno', label: 'Ninguno' },
  { value: 'bufanda', label: 'Bufanda' },
  { value: 'gafas', label: 'Gafas' },
  { value: 'capa', label: 'Capa' },
  { value: 'auriculares', label: 'Auriculares' },
];

const PREVIEW_ACTIONS: { value: CharacterAction; label: string }[] = [
  { value: 'caminar', label: 'Caminar' },
  { value: 'correr', label: 'Correr' },
  { value: 'senalar', label: 'Señalar' },
  { value: 'celebrar', label: 'Celebrar' },
  { value: 'susto', label: 'Susto' },
  { value: 'reposo', label: 'Reposo' },
];

const PREVIEW_EXPRESSIONS: { value: Expression; label: string }[] = [
  { value: 'determinado', label: 'Determinado' },
  { value: 'feliz', label: 'Feliz' },
  { value: 'sorprendido', label: 'Sorprendido' },
  { value: 'asustado', label: 'Asustado' },
  { value: 'enojado', label: 'Enojado' },
  { value: 'neutral', label: 'Neutral' },
];

const COLOR_SWATCHES = ['#00E5FF', '#FF007F', '#FFD166', '#38BDF8', '#A78BFA', '#34D399', '#F87171'];

export function CharacterEditor({ characters, onChangeCharacter }: CharacterEditorProps) {
  const [selectedId, setSelectedId] = useState(characters[0]?.id ?? '');
  const [previewAction, setPreviewAction] = useState<CharacterAction>('caminar');
  const [previewExpression, setPreviewExpression] = useState<Expression>('determinado');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selected = characters.find((c) => c.id === selectedId) ?? characters[0];

  useEffect(() => {
    if (!selected && characters[0]) {
      setSelectedId(characters[0].id);
    }
  }, [characters, selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selected) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const t0 = performance.now();

    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      const speed = previewAction === 'correr' ? 11.5 : previewAction === 'caminar' ? 6.8 : 0;
      drawCartoonCharacter(ctx, selected, {
        action: previewAction,
        expression: previewExpression,
        phase: t * speed,
        time: t,
        talking: previewAction === 'senalar' || previewExpression === 'feliz',
        facing: 1,
      });
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [selected, previewAction, previewExpression]);

  if (!selected) return null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Elenco articulado por código</h2>
        <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
          Muñecos 2D generados proceduralmente sin imágenes externas. Sus piernas, brazos y expresiones se animan directamente en el mundo 3D.
        </p>
      </div>

      {/* Selector de personaje */}
      <div className="flex items-center gap-1 p-1 bg-[#0B0B0E] rounded-lg border border-[#262632]">
        {characters.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedId(c.id)}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              c.id === selected.id
                ? 'bg-[#1B1B23] text-[#00E5FF] border border-[#00E5FF]/40'
                : 'text-[#9CA3AF] hover:text-white border border-transparent'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Vista previa viva del muñeco */}
      <div className="bg-[#0B0B0E] border border-[#262632] rounded-xl p-3">
        <div className="flex items-center justify-center h-56 relative overflow-hidden rounded-lg bg-[#111118]">
          <canvas
            ref={canvasRef}
            width={512}
            height={768}
            className="h-52 w-auto"
            aria-label={`Vista previa animada de ${selected.name}`}
          />
          <span className="absolute bottom-2 right-3 text-[11px] font-mono text-[#9CA3AF] tabular-nums">
            cast.ts · 512×768
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            Prueba de movimiento
            <select
              value={previewAction}
              onChange={(e) => setPreviewAction(e.target.value as CharacterAction)}
              className="bg-[#14141A] border border-[#262632] text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#00E5FF]"
            >
              {PREVIEW_ACTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            Expresión
            <select
              value={previewExpression}
              onChange={(e) => setPreviewExpression(e.target.value as Expression)}
              className="bg-[#14141A] border border-[#262632] text-white text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#00E5FF]"
            >
              {PREVIEW_EXPRESSIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Parámetros del personaje */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-[#C7CCD8] flex flex-col gap-1.5">
            Nombre
            <input
              type="text"
              value={selected.name}
              onChange={(e) => onChangeCharacter(selected.id, { name: e.target.value })}
              className="bg-[#0B0B0E] border border-[#262632] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            />
          </label>
          <label className="text-xs text-[#C7CCD8] flex flex-col gap-1.5">
            Escala ({selected.scale.toFixed(2)}×)
            <input
              type="range"
              min="0.78"
              max="1.22"
              step="0.02"
              value={selected.scale}
              onChange={(e) => onChangeCharacter(selected.id, { scale: Number(e.target.value) })}
              className="mt-2"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-[#C7CCD8] flex flex-col gap-1.5">
            Peinado / Gorro
            <select
              value={selected.hairStyle}
              onChange={(e) => onChangeCharacter(selected.id, { hairStyle: e.target.value as HairStyle })}
              className="bg-[#0B0B0E] border border-[#262632] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            >
              {HAIR_OPTIONS.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[#C7CCD8] flex flex-col gap-1.5">
            Accesorio
            <select
              value={selected.accessory}
              onChange={(e) => onChangeCharacter(selected.id, { accessory: e.target.value as AccessoryStyle })}
              className="bg-[#0B0B0E] border border-[#262632] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
            >
              {ACCESSORY_OPTIONS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <span className="text-xs text-[#C7CCD8] block mb-2">Color de acento (zapatillas, accesorio y puños)</span>
          <div className="flex items-center gap-2 flex-wrap">
            {COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => onChangeCharacter(selected.id, { accentColor: hex })}
                aria-label={`Elegir color ${hex}`}
                className={`w-7 h-7 rounded-lg transition-transform ${
                  selected.accentColor.toLowerCase() === hex.toLowerCase()
                    ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#14141A]'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            Chaqueta
            <input
              type="color"
              value={selected.jacketColor}
              onChange={(e) => onChangeCharacter(selected.id, { jacketColor: e.target.value })}
              className="w-full h-9 rounded-lg bg-[#0B0B0E] border border-[#262632] p-0.5 cursor-pointer"
            />
          </label>
          <label className="text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            Cabello
            <input
              type="color"
              value={selected.hairColor}
              onChange={(e) => onChangeCharacter(selected.id, { hairColor: e.target.value })}
              className="w-full h-9 rounded-lg bg-[#0B0B0E] border border-[#262632] p-0.5 cursor-pointer"
            />
          </label>
          <label className="text-[11px] text-[#9CA3AF] flex flex-col gap-1">
            Piel
            <input
              type="color"
              value={selected.skinColor}
              onChange={(e) => onChangeCharacter(selected.id, { skinColor: e.target.value })}
              className="w-full h-9 rounded-lg bg-[#0B0B0E] border border-[#262632] p-0.5 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

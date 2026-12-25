import { Download, X } from 'lucide-react';
import { ExportFps, ExportResolution } from '../studio/types';

interface ExportModalProps {
  open: boolean;
  resolution: ExportResolution;
  fps: ExportFps;
  audioEnabled: boolean;
  duration: number;
  onChangeResolution: (res: ExportResolution) => void;
  onChangeFps: (fps: ExportFps) => void;
  onToggleAudio: (enabled: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function ExportModal({
  open,
  resolution,
  fps,
  audioEnabled,
  duration,
  onChangeResolution,
  onChangeFps,
  onToggleAudio,
  onClose,
  onConfirm,
}: ExportModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#0B0B0F] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Exportar video vertical</h2>
            <p className="text-xs text-[#9CA3AF] mt-1 tabular-nums">
              Formato WebM (9:16) · {duration.toFixed(1)} s · Incluye tus efectos, subtítulos y rampa de tiempo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#111115]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-xs font-medium text-[#D4D4D8] block mb-2">Resolución</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeResolution('1080p')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  resolution === '1080p'
                    ? 'bg-[#111115] border-white/40 text-white'
                    : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                }`}
              >
                <div className="text-sm font-semibold">1080p Full HD</div>
                <div className="text-[11px] font-mono tabular-nums mt-0.5 text-white">1080×1920</div>
              </button>
              <button
                type="button"
                onClick={() => onChangeResolution('2k')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  resolution === '2k'
                    ? 'bg-[#111115] border-white/35 text-white'
                    : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                }`}
              >
                <div className="text-sm font-semibold">2K Ultra</div>
                <div className="text-[11px] font-mono tabular-nums mt-0.5 text-[#D4D4D8]">1440×2560</div>
              </button>
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-[#D4D4D8] block mb-2">Tasa de fotogramas</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeFps(30)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold font-mono tabular-nums transition-colors ${
                  fps === 30
                    ? 'bg-[#111115] border-white/40 text-white'
                    : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                }`}
              >
                30 fps · Estándar
              </button>
              <button
                type="button"
                onClick={() => onChangeFps(60)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold font-mono tabular-nums transition-colors ${
                  fps === 60
                    ? 'bg-[#111115] border-white/40 text-white'
                    : 'bg-[#000000] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                }`}
              >
                60 fps · Fluidez total
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between text-xs text-white bg-[#000000] border border-white/[0.08] rounded-xl px-3.5 py-3">
            <span>Incluir banda sonora y efectos de audio</span>
            <input
              type="checkbox"
              checked={audioEnabled}
              onChange={(e) => onToggleAudio(e.target.checked)}
              className="accent-white"
            />
          </label>

          {resolution === '2k' && fps === 60 && (
            <p className="text-[11px] text-[#FFD166] bg-[#251E10] border border-[#FFD166]/30 rounded-lg px-3 py-2 leading-relaxed">
              Nota: 2K a 60 fps consume más GPU y memoria durante la grabación. Si tu equipo va lento, prueba 1080p a 60 fps o 2K a 30 fps.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-lg bg-[#000000] border border-white/[0.08] text-xs font-medium text-[#D4D4D8] hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 rounded-lg accent-gradient text-white text-xs font-semibold hover:opacity-95 active:scale-[0.98] transition-[transform,opacity] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <Download className="w-3.5 h-3.5" />
            Comenzar exportación
          </button>
        </div>
      </div>
    </div>
  );
}

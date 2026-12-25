import { Camera, Download, Footprints, Layers } from 'lucide-react';
import { QaFrame } from '../studio/types';

interface QaPanelProps {
  walkFrames: QaFrame[];
  shotFrames: QaFrame[];
  sheetUrl: string | null;
  busy: boolean;
  onRunWalkQa: () => void;
  onRunShotQa: () => void;
  onDownloadSheet: () => void;
  onDownloadCurrentFrame: () => void;
}

export function QaPanel({
  walkFrames,
  shotFrames,
  sheetUrl,
  busy,
  onRunWalkQa,
  onRunShotQa,
  onDownloadSheet,
  onDownloadCurrentFrame,
}: QaPanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Control de calidad (QA)</h2>
        <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
          Adaptación en navegador de <span className="font-mono text-[#D4D4D8]">verify_studio</span> y{' '}
          <span className="font-mono text-[#D4D4D8]">sbs_sheet</span>. Comprueba que las piernas se muevan al caminar antes de exportar.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onRunWalkQa}
          className="flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-4 rounded-xl accent-gradient text-white font-semibold text-xs hover:opacity-95 active:scale-[0.98] transition-[transform,opacity] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <Footprints className="w-4 h-4" />
          Verificar caminata (4 fotogramas)
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onRunShotQa}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#111115] border border-white/[0.08] text-white font-medium text-xs hover:border-white/25 transition-colors disabled:opacity-50"
        >
          <Layers className="w-4 h-4 text-[#D4D4D8]" />
          Generar hoja de todos los planos
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onDownloadCurrentFrame}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#000000] border border-white/[0.08] text-[#D4D4D8] font-medium text-xs hover:text-white hover:border-white/20 transition-colors disabled:opacity-50"
        >
          <Camera className="w-4 h-4" />
          Capturar fotograma actual (PNG)
        </button>
      </div>

      {walkFrames.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white">Secuencia de zancada</span>
            <span className="text-[11px] text-white">4 cuadros seguidos</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {walkFrames.map((f) => (
              <div key={f.label} className="bg-[#000000] border border-white/[0.08] rounded-lg overflow-hidden">
                <img
                  src={f.dataUrl}
                  alt={f.label}
                  className="w-full aspect-[9/16] object-cover"
                />
                <div className="px-2 py-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-[#D4D4D8] truncate">{f.label}</span>
                  <span className="font-mono text-white tabular-nums">{f.time.toFixed(2)}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {shotFrames.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          <span className="text-xs font-medium text-white block">Fotogramas clave por plano</span>
          <div className="grid grid-cols-3 gap-1.5">
            {shotFrames.map((f) => (
              <div key={f.label} className="bg-[#000000] border border-white/[0.08] rounded-md overflow-hidden">
                <img
                  src={f.dataUrl}
                  alt={f.label}
                  className="w-full aspect-[9/16] object-cover"
                />
                <p className="px-1.5 py-1 text-[10px] text-[#9CA3AF] truncate">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {sheetUrl && (
        <div className="pt-3 border-t border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white">Hoja de contactos lista</span>
            <button
              type="button"
              onClick={onDownloadSheet}
              className="flex items-center gap-1.5 text-xs font-medium text-white hover:text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar JPEG
            </button>
          </div>
          <img
            src={sheetUrl}
            alt="Hoja de contactos de verificación"
            className="w-full rounded-lg border border-white/[0.08]"
          />
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileCode2, Smartphone } from 'lucide-react';
import { downloadAndroidProjectZip, generateAndroidProjectFiles } from '../android/projectGenerator';
import { EffectInstance, StoryPreset, StudioSettings } from '../studio/types';

interface AndroidAppPanelProps {
  story: StoryPreset;
  globalEffects: EffectInstance[];
  settings: StudioSettings;
  onOpenMobilePreview: () => void;
}

export function AndroidAppPanel({
  story,
  globalEffects,
  settings,
  onOpenMobilePreview,
}: AndroidAppPanelProps) {
  const files = useMemo(
    () => generateAndroidProjectFiles(story, globalEffects, settings),
    [story, globalEffects, settings],
  );
  const [selectedPath, setSelectedPath] = useState(files[4]?.path ?? files[0]?.path ?? '');
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const selectedFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      await downloadAndroidProjectZip(story, globalEffects, settings);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="space-y-5 min-w-0">
      <div>
        <h2 className="text-base font-semibold text-white">App Android (Kotlin + Compose)</h2>
        <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
          Proyecto completo de un solo módulo y una sola Activity sincronizado con tus efectos y ajustes actuales, listo para abrir en Android Studio y compilar el APK.
        </p>
      </div>

      <dl className="bg-[#000000] border border-white/[0.08] rounded-xl px-4 py-2 divide-y divide-white/[0.06] text-[11px] text-[#D4D4D8] min-w-0">
        <div className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 min-w-0">
          <dt className="text-[#9CA3AF] shrink-0">Compatibilidad SDK</dt>
          <dd className="font-mono text-white tabular-nums text-right min-w-0 break-words">
            API 26 – 37 (Android 17)
          </dd>
        </div>
        <div className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 min-w-0">
          <dt className="text-[#9CA3AF] shrink-0">Interfaz</dt>
          <dd className="font-mono text-white tabular-nums text-right min-w-0 break-words">
            Compose BOM 2026.01.01
          </dd>
        </div>
        <div className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 min-w-0">
          <dt className="text-[#9CA3AF] shrink-0">Núcleo multimedia</dt>
          <dd className="font-mono text-[#D4D4D8] tabular-nums text-right min-w-0 break-words">
            Media3 1.11.2 · ExoPlayer
          </dd>
        </div>
        <div className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 min-w-0">
          <dt className="text-[#9CA3AF] shrink-0">Arquitectura</dt>
          <dd className="text-white text-right min-w-0 break-words">Sin XML, sin Java, sin NDK</dd>
        </div>
      </dl>

      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          disabled={zipping}
          onClick={handleDownloadZip}
          className="w-full min-h-[48px] py-2.5 px-4 rounded-xl accent-gradient text-white text-xs font-semibold hover:opacity-95 active:scale-[0.98] transition-[transform,opacity] flex items-center justify-center gap-2 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <Download className="w-4 h-4" />
          {zipping ? 'Empaquetando proyecto...' : 'Descargar proyecto Android (.zip)'}
        </button>

        <button
          type="button"
          onClick={onOpenMobilePreview}
          className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[#111115] border border-white/[0.14] text-white text-xs font-medium hover:border-white/30 transition-colors flex items-center justify-center gap-2"
        >
          <Smartphone className="w-4 h-4 text-[#D4D4D8]" />
          Probar vista móvil Android (4 pestañas)
        </button>
      </div>

      <p className="text-[11px] text-[#9CA3AF] leading-relaxed bg-[#000000] border border-white/[0.08] rounded-lg px-3.5 py-2.5">
        Nota: Este entorno web no compila archivos <span className="font-mono text-white">.apk</span> binarios. Descomprime el <span className="font-mono text-white">.zip</span> en Android Studio y pulsa <span className="text-white">Build APK(s)</span>.
      </p>

      {/* Explorador y visor de código Kotlin/Gradle */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.08] min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white tabular-nums">Archivos fuente ({files.length})</span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-[11px] text-[#D4D4D8] hover:text-white flex items-center gap-1 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado' : 'Copiar código'}
          </button>
        </div>

        <select
          value={selectedFile?.path}
          onChange={(e) => setSelectedPath(e.target.value)}
          className="w-full min-w-0 bg-[#000000] border border-white/[0.08] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-white/35"
        >
          {files.map((f) => (
            <option key={f.path} value={f.path}>
              {f.path}
            </option>
          ))}
        </select>

        {selectedFile && (
          <div className="bg-[#000000] border border-white/[0.08] rounded-xl overflow-hidden min-w-0">
            <div className="px-3 py-2 border-b border-white/[0.08] flex items-center gap-2 text-[11px] text-[#9CA3AF] min-w-0">
              <FileCode2 className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="truncate">{selectedFile.description}</span>
            </div>
            <pre className="p-3 text-[11px] leading-relaxed font-mono text-[#D6DBE5] overflow-x-auto max-h-72 overflow-y-auto whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

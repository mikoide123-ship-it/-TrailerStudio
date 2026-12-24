import { useMemo, useState } from 'react';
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

  const selectedFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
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
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">App Android (Kotlin + Compose)</h2>
        <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
          Proyecto completo de un solo módulo y una sola Activity sincronizado con tus efectos y ajustes actuales, listo para abrir en Android Studio y compilar el APK.
        </p>
      </div>

      <div className="bg-[#0B0B0E] border border-[#262632] rounded-xl p-3 space-y-2 text-[11px] text-[#C7CCD8]">
        <div className="flex items-center justify-between">
          <span className="text-[#9CA3AF]">Compatibilidad SDK</span>
          <span className="font-mono text-[#00E5FF] tabular-nums">API 26 – 37 (Android 17)</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#9CA3AF]">Interfaz</span>
          <span className="font-mono text-white">Compose BOM 2026.01.01</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#9CA3AF]">Núcleo multimedia</span>
          <span className="font-mono text-[#FF007F]">Media3 1.11.2 · ExoPlayer</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#9CA3AF]">Arquitectura</span>
          <span className="text-white">Sin XML, sin Java, sin NDK</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          disabled={zipping}
          onClick={handleDownloadZip}
          className="w-full py-2.5 px-4 rounded-lg bg-[#00E5FF] text-[#0B0B0E] text-xs font-bold hover:bg-[#33ECFF] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {zipping ? 'Empaquetando proyecto...' : 'Descargar proyecto Android (.zip)'}
        </button>

        <button
          type="button"
          onClick={onOpenMobilePreview}
          className="w-full py-2.5 px-4 rounded-lg bg-[#1B1B23] border border-[#FF007F]/50 text-white text-xs font-medium hover:border-[#FF007F] transition-colors flex items-center justify-center gap-2"
        >
          <Smartphone className="w-4 h-4 text-[#FF007F]" />
          Probar vista móvil Android (4 pestañas)
        </button>
      </div>

      <p className="text-[11px] text-[#9CA3AF] leading-relaxed bg-[#0B0B0E] border border-[#262632] rounded-lg px-3 py-2">
        Nota: Este entorno web no compila archivos <span className="font-mono text-white">.apk</span> binarios. Descomprime el <span className="font-mono text-white">.zip</span> en Android Studio y pulsa <span className="text-white">Build APK(s)</span>.
      </p>

      {/* Explorador y visor de código Kotlin/Gradle */}
      <div className="space-y-2.5 pt-2 border-t border-[#262632]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white">Archivos fuente ({files.length})</span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-[11px] text-[#00E5FF] hover:text-white flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado' : 'Copiar código'}
          </button>
        </div>

        <select
          value={selectedFile?.path}
          onChange={(e) => setSelectedPath(e.target.value)}
          className="w-full bg-[#0B0B0E] border border-[#262632] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00E5FF]"
        >
          {files.map((f) => (
            <option key={f.path} value={f.path}>
              {f.path}
            </option>
          ))}
        </select>

        {selectedFile && (
          <div className="bg-[#0B0B0E] border border-[#262632] rounded-xl overflow-hidden">
            <div className="px-3 py-2 border-b border-[#1E1E28] flex items-center gap-2 text-[11px] text-[#9CA3AF]">
              <FileCode2 className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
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

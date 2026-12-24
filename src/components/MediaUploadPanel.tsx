import { useRef } from 'react';
import { Film, ImagePlus, Trash2 } from 'lucide-react';
import { SourceMode, UploadedMediaItem } from '../studio/types';

interface MediaUploadPanelProps {
  sourceMode: SourceMode;
  onChangeSourceMode: (mode: SourceMode) => void;
  media: UploadedMediaItem[];
  onAddFiles: (files: FileList) => void;
  onRemoveMedia: (id: string) => void;
}

const SOURCE_OPTIONS: { id: SourceMode; label: string }[] = [
  { id: 'escena_3d', label: 'Escena 3D' },
  { id: 'mixto', label: 'Mixto' },
  { id: 'medios', label: 'Mis archivos' },
];

export function MediaUploadPanel({
  sourceMode,
  onChangeSourceMode,
  media,
  onAddFiles,
  onRemoveMedia,
}: MediaUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-3 pt-3 border-t border-[#262632]">
      <div>
        <span className="text-xs font-semibold text-white block">Origen visual</span>
        <p className="text-[11px] text-[#9CA3AF] mt-0.5">
          Sube tus propias fotos o videos para usarlos de fondo o dentro del collage 2×2, tarjetas 3D y túnel.
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-[#0B0B0E] rounded-lg border border-[#262632]">
        {SOURCE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChangeSourceMode(opt.id)}
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              sourceMode === opt.id
                ? 'bg-[#1B1B23] text-[#00E5FF] border border-[#00E5FF]/40'
                : 'text-[#9CA3AF] hover:text-white border border-transparent'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full py-2.5 px-3 rounded-lg bg-[#0B0B0E] border border-dashed border-[#38384A] hover:border-[#00E5FF] text-xs font-medium text-[#C7CCD8] hover:text-white flex items-center justify-center gap-2 transition-colors"
      >
        <ImagePlus className="w-4 h-4 text-[#00E5FF]" />
        Subir fotos o videos (máx. 8)
      </button>

      {media.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5">
          {media.map((item) => (
            <div
              key={item.id}
              className="relative aspect-[9/12] rounded-md overflow-hidden bg-[#0B0B0E] border border-[#262632] group"
            >
              {item.kind === 'image' ? (
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#00E5FF] bg-[#111118] p-1">
                  <Film className="w-4 h-4 mb-1" />
                  <span className="text-[9px] text-[#C7CCD8] truncate w-full text-center">
                    {item.name}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => onRemoveMedia(item.id)}
                aria-label={`Quitar ${item.name}`}
                className="absolute top-1 right-1 p-1 rounded bg-[#0B0B0E]/85 text-[#FF007F] hover:text-white"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

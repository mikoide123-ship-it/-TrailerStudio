import { ExportFps, ExportResolution, QaFrame } from './types';

export function getExportDimensions(resolution: ExportResolution): { width: number; height: number; label: string } {
  if (resolution === '2k') {
    return { width: 1440, height: 2560, label: '2K vertical (1440×2560)' };
  }
  return { width: 1080, height: 1920, label: 'Full HD vertical (1080×1920)' };
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Une fotogramas de QA en una hoja de contactos horizontal estilo sbs_sheet.py.
 */
export async function stitchContactSheet(frames: QaFrame[], title: string): Promise<string> {
  const frameW = 360;
  const frameH = 640;
  const pad = 18;
  const headerH = 56;
  const labelH = 44;

  const canvas = document.createElement('canvas');
  canvas.width = frames.length * frameW + (frames.length + 1) * pad;
  canvas.height = headerH + frameH + labelH + pad * 2;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B0B0E';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#F2F4F8';
  ctx.font = '700 22px Outfit, sans-serif';
  ctx.fillText(title, pad, 36);

  ctx.fillStyle = '#00E5FF';
  ctx.font = '500 13px JetBrains Mono, monospace';
  ctx.fillText(
    `Hoja de verificación · ${frames.length} fotogramas · 9:16`,
    canvas.width - pad - 340,
    35,
  );

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const x = pad + i * (frameW + pad);
    const y = headerH + pad * 0.5;

    ctx.fillStyle = '#14141A';
    ctx.fillRect(x - 2, y - 2, frameW + 4, frameH + labelH + 4);

    const img = await loadImg(f.dataUrl);
    ctx.drawImage(img, x, y, frameW, frameH);

    ctx.strokeStyle = '#262632';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, frameW, frameH);

    ctx.fillStyle = '#F2F4F8';
    ctx.font = '600 14px Manrope, sans-serif';
    ctx.fillText(f.label, x + 10, y + frameH + 19);

    ctx.fillStyle = '#00E5FF';
    ctx.font = '500 12px JetBrains Mono, monospace';
    ctx.fillText(
      `t=${f.time.toFixed(2)}s · F${f.frame}${f.legDeltaLabel ? ` · ${f.legDeltaLabel}` : ''}`,
      x + 10,
      y + frameH + 36,
    );
  }

  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Graba el canvas compuesto + pista Web Audio en formato WebM (30/60 fps, 1080p/2K).
 */
export function createVideoRecorder(
  canvas: HTMLCanvasElement,
  audioStream: MediaStream | null,
  options: { fps: ExportFps; resolution: ExportResolution },
  onData: (blob: Blob) => void,
  onError: (msg: string) => void,
): { stop: () => void } | null {
  try {
    const canvasStream = canvas.captureStream(options.fps);
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks());
    }
    const stream = new MediaStream(combinedTracks);

    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = candidates.find(
      (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t),
    );
    if (!mimeType) {
      onError('Tu navegador no admite grabación directa en WebM.');
      return null;
    }

    const baseBitrate = options.resolution === '2k' ? 14_000_000 : 8_500_000;
    const videoBitsPerSecond = options.fps === 60 ? Math.round(baseBitrate * 1.45) : baseBitrate;

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond,
    });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      onData(blob);
      canvasStream.getTracks().forEach((t) => t.stop());
    };
    recorder.onerror = () => {
      onError('No se pudo completar la grabación del video.');
    };

    recorder.start(150);
    return {
      stop: () => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      },
    };
  } catch {
    onError('Error al inicializar el grabador de video en este navegador.');
    return null;
  }
}

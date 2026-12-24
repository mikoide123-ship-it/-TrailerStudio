import { useEffect, useRef } from 'react';
import { ProceduralAudioEngine } from '../studio/audio';

interface AudioVisualizerProps {
  audio: ProceduralAudioEngine;
  isPlaying: boolean;
  height?: number;
  bars?: number;
}

export function AudioVisualizer({ audio, isPlaying, height = 40, bars = 28 }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const levels = audio.getSpectrumLevels(bars, (now - start) / 1000, isPlaying);
      const gap = 3;
      const barW = Math.max(2, (w - gap * (bars - 1)) / bars);

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#00E5FF');
      grad.addColorStop(0.55, '#00B8D4');
      grad.addColorStop(1, '#FF007F');

      ctx.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const amp = Math.max(0.08, Math.min(1, levels[i]));
        const bh = Math.max(3, amp * (h - 4));
        const x = i * (barW + gap);
        const y = (h - bh) / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, bh, 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [audio, isPlaying, bars]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={height}
      className="w-full block"
      style={{ height }}
      aria-label="Visualizador de espectro de audio en tiempo real"
    />
  );
}

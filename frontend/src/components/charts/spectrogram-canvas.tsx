"use client";

import { useEffect, useRef } from "react";

function colorFor(v: number): string {
  const hue = 260 - v * 220;
  return `hsl(${hue}, 85%, ${25 + v * 45}%)`;
}

export function SpectrogramCanvas({ spectrogram }: { spectrogram: number[][] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || spectrogram.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rows = spectrogram.length;
    const cols = spectrogram[0].length;
    canvas.width = cols;
    canvas.height = rows;

    const imageData = ctx.createImageData(cols, rows);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = spectrogram[rows - 1 - r][c];
        const idx = (r * cols + c) * 4;
        const [rr, gg, bb] = hslToRgb(260 - v * 220, 0.85, 0.25 + v * 0.45);
        imageData.data[idx] = rr;
        imageData.data[idx + 1] = gg;
        imageData.data[idx + 2] = bb;
        imageData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }, [spectrogram]);

  return (
    <canvas
      ref={ref}
      className="h-40 w-full rounded-lg [image-rendering:pixelated]"
      aria-label="Mel spectrogram visualization"
      role="img"
    />
  );
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

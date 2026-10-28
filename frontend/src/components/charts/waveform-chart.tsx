"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis } from "recharts";

export function WaveformChart({ waveform }: { waveform: number[] }) {
  const data = waveform.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={140}>
      <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <XAxis dataKey="i" hide />
        <Area type="monotone" dataKey="v" stroke="hsl(var(--primary))" fill="url(#waveGradient)" strokeWidth={1.5} isAnimationActive />
      </AreaChart>
    </ResponsiveContainer>
  );
}

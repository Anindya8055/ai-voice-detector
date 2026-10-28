"use client";

import { motion } from "framer-motion";
import { Clock, Radio, Waves, HardDrive, Cpu, Timer } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ProbabilityDonut } from "@/components/charts/probability-donut";
import { ConfidenceGauge } from "@/components/charts/confidence-gauge";
import { WaveformChart } from "@/components/charts/waveform-chart";
import { SpectrogramCanvas } from "@/components/charts/spectrogram-canvas";
import { StatCard } from "@/components/dashboard/stat-card";
import { ExplanationPanel } from "@/components/dashboard/explanation-panel";
import { ExportButtons } from "@/components/dashboard/export-buttons";
import { DetectionResult } from "@/types/analysis";
import { formatDuration, formatBytes, riskColor } from "@/lib/utils";

export function ResultDashboard({ result }: { result: DetectionResult }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Detection Result</p>
          <h1 className="text-2xl font-bold tracking-tight">
            Verdict: <span className={riskColor(result.risk_level)}>{result.prediction}</span>
          </h1>
        </div>
        <ExportButtons result={result} />
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center lg:col-span-1">
          <CardHeader className="w-full"><CardTitle>Probability</CardTitle></CardHeader>
          <ProbabilityDonut aiProbability={result.ai_probability} humanProbability={result.human_probability} />
          <div className="mt-2 flex gap-6 text-sm">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" /> AI {result.ai_probability}%</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> Human {result.human_probability}%</span>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center lg:col-span-1">
          <CardHeader className="w-full"><CardTitle>Confidence</CardTitle></CardHeader>
          <ConfidenceGauge confidence={result.confidence} riskLevel={result.risk_level} />
        </Card>

        <div className="grid grid-cols-2 gap-4 lg:col-span-1">
          <StatCard icon={Clock} label="Duration" value={formatDuration(result.metadata.duration_seconds)} />
          <StatCard icon={Radio} label="Sample Rate" value={`${result.metadata.sample_rate / 1000}kHz`} />
          <StatCard icon={Waves} label="Channels" value={result.metadata.channels} />
          <StatCard icon={HardDrive} label="File Size" value={formatBytes(result.metadata.file_size_bytes)} />
          <StatCard icon={Cpu} label="Model" value={result.model_version.split("/").pop() || result.model_version} />
          <StatCard icon={Timer} label="Inference" value={`${result.inference_time_ms.toFixed(0)}ms`} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Waveform</CardTitle></CardHeader>
          <WaveformChart waveform={result.waveform} />
        </Card>
        <Card>
          <CardHeader><CardTitle>Spectrogram</CardTitle></CardHeader>
          <SpectrogramCanvas spectrogram={result.spectrogram} />
        </Card>
      </div>

      <div className="mt-5">
        <ExplanationPanel points={result.explanation} />
      </div>
    </div>
  );
}

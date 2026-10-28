"use client";

import { Download, FileJson, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetectionResult } from "@/types/analysis";

export function ExportButtons({ result }: { result: DetectionResult }) {
  function exportJson() {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    downloadBlob(blob, `voiceguard-report-${result.id}.json`);
  }

  function exportCsv() {
    const rows = [
      ["field", "value"],
      ["id", result.id],
      ["prediction", result.prediction],
      ["ai_probability", String(result.ai_probability)],
      ["human_probability", String(result.human_probability)],
      ["confidence", String(result.confidence)],
      ["risk_level", result.risk_level],
      ["model_version", result.model_version],
      ["duration_seconds", String(result.metadata.duration_seconds)],
      ["sample_rate", String(result.metadata.sample_rate)],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv" }), `voiceguard-report-${result.id}.csv`);
  }

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("VoiceGuard AI — Detection Report", 14, 18);
    doc.setFontSize(11);
    const lines = [
      `Prediction: ${result.prediction}`,
      `AI Probability: ${result.ai_probability}%`,
      `Human Probability: ${result.human_probability}%`,
      `Confidence: ${result.confidence}%`,
      `Risk Level: ${result.risk_level}`,
      `Model Version: ${result.model_version}`,
      `Inference Time: ${result.inference_time_ms}ms`,
      `Duration: ${result.metadata.duration_seconds}s`,
      `Sample Rate: ${result.metadata.sample_rate}Hz`,
      `Channels: ${result.metadata.channels}`,
      "",
      "Explanation:",
      ...result.explanation.map((e) => `- ${e.factor}: ${e.detail}`),
    ];
    doc.text(lines, 14, 32, { maxWidth: 180 });
    doc.save(`voiceguard-report-${result.id}.pdf`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={exportPdf}>
        <Download className="h-4 w-4" /> PDF
      </Button>
      <Button variant="outline" size="sm" onClick={exportJson}>
        <FileJson className="h-4 w-4" /> JSON
      </Button>
      <Button variant="outline" size="sm" onClick={exportCsv}>
        <FileText className="h-4 w-4" /> CSV
      </Button>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

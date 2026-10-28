"use client";

import { motion } from "framer-motion";
import { Waves, ShieldCheck, Gauge, FileBarChart, Zap, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  { icon: Waves, title: "Deep Acoustic Analysis", desc: "MFCC, pitch, spectral centroid, and energy features extracted from every recording." },
  { icon: Gauge, title: "Confidence Scoring", desc: "Calibrated AI vs. human probability with a clear confidence and risk rating." },
  { icon: FileBarChart, title: "Visual Forensics", desc: "Interactive waveform, spectrogram, and frequency spectrum visualizations." },
  { icon: ShieldCheck, title: "Explainable Results", desc: "Plain-English reasoning behind every prediction — no black box." },
  { icon: Zap, title: "Fast Inference", desc: "ONNX-accelerated pipeline returns results in seconds, not minutes." },
  { icon: Lock, title: "Private by Design", desc: "Files are processed securely and never shared with third parties." },
];

export function Features() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for accuracy and trust</h2>
        <p className="mt-3 text-muted-foreground">Everything you need to verify whether a voice is real.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="h-full transition-transform hover:-translate-y-1 hover:shadow-glow">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

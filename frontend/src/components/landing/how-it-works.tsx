"use client";

import { motion } from "framer-motion";

const steps = [
  { n: "01", title: "Upload", desc: "Drop in any audio file up to 100MB. We auto-convert unsupported codecs with FFmpeg." },
  { n: "02", title: "Preprocess", desc: "Audio is normalized, resampled to 16kHz mono, and trimmed of silence." },
  { n: "03", title: "Analyze", desc: "MFCC, pitch, and spectral features feed a transformer-based detection model." },
  { n: "04", title: "Report", desc: "Get probability scores, confidence, waveform/spectrogram, and an explanation." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
        <p className="mt-3 text-muted-foreground">From upload to verdict in four steps.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="relative rounded-2xl border border-border bg-card/40 p-6"
          >
            <span className="text-3xl font-bold text-primary/30">{s.n}</span>
            <h3 className="mt-3 font-semibold">{s.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

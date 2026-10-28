"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const messages = [
  "Uploading audio...",
  "Preprocessing & normalizing...",
  "Extracting acoustic features...",
  "Running AI detection model...",
  "Generating explanation...",
];

const longRunningMessages = [
  "Still running the model — longer clips take longer...",
  "Almost there, hang tight...",
];

export function AnalyzingOverlay() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => s + 1);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const message =
    step < messages.length
      ? messages[step]
      : longRunningMessages[(step - messages.length) % longRunningMessages.length];

  return (
    <div className="glass flex flex-col items-center rounded-2xl p-14" role="status" aria-live="polite">
      <div className="mb-8 flex h-16 items-end gap-1.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.span
            key={i}
            className="w-1.5 rounded-full bg-gradient-to-t from-primary to-accent"
            animate={{ height: ["20%", "100%", "20%"] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
            style={{ height: "20%" }}
          />
        ))}
      </div>
      <motion.p key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-medium">
        {message}
      </motion.p>
      <div className="mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-accent"
          initial={{ width: "0%" }}
          animate={{ width: `${Math.min(((step + 1) / messages.length) * 100, 100)}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
}

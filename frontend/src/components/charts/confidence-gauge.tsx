"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  confidence: number;
  riskLevel: string;
}

const riskStyles: Record<string, string> = {
  low: "from-success to-emerald-400",
  medium: "from-yellow-400 to-yellow-500",
  high: "from-orange-500 to-orange-600",
  critical: "from-danger to-red-600",
};

export function ConfidenceGauge({ confidence, riskLevel }: Props) {
  const radius = 80;
  const circumference = Math.PI * radius;
  const offset = circumference - (confidence / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="110" viewBox="0 0 200 110">
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <motion.path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          className={cn("stroke-current text-primary")}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="-mt-8 text-center">
        <p className="text-2xl font-bold">{confidence.toFixed(0)}%</p>
        <p className={cn("text-xs font-medium uppercase tracking-wide", `bg-gradient-to-r ${riskStyles[riskLevel]} bg-clip-text text-transparent`)}>
          {riskLevel} risk
        </p>
      </div>
    </div>
  );
}

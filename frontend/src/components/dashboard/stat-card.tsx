"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  suffix?: string;
  animateNumber?: boolean;
}

export function StatCard({ icon: Icon, label, value, suffix = "", animateNumber }: Props) {
  const [display, setDisplay] = useState(animateNumber ? 0 : value);

  useEffect(() => {
    if (!animateNumber || typeof value !== "number") return;
    const duration = 800;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(progress * (value as number)));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [value, animateNumber]);

  return (
    <Card className="flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <motion.p className="text-lg font-semibold">
          {display}
          {suffix}
        </motion.p>
      </div>
    </Card>
  );
}

"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ExplanationPoint } from "@/types/analysis";

export function ExplanationPanel({ points }: { points: ExplanationPoint[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Why this prediction?</CardTitle>
      </CardHeader>
      <div className="space-y-3">
        {points.map((p, i) => (
          <motion.div
            key={p.factor}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 rounded-xl border border-border/60 p-3.5"
          >
            <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${p.impact >= 0 ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}>
              {p.impact >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            </div>
            <div>
              <p className="text-sm font-medium">{p.factor}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{p.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

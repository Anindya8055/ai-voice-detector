"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

interface Props {
  aiProbability: number;
  humanProbability: number;
}

export function ProbabilityDonut({ aiProbability, humanProbability }: Props) {
  const data = [
    { name: "AI", value: aiProbability, color: "hsl(0 84% 60%)" },
    { name: "Human", value: humanProbability, color: "hsl(142 71% 45%)" },
  ];

  return (
    <div className="relative h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            innerRadius={70}
            outerRadius={95}
            paddingAngle={3}
            startAngle={90}
            endAngle={-270}
            isAnimationActive
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="none" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-3xl font-bold"
        >
          {aiProbability.toFixed(0)}%
        </motion.span>
        <span className="text-xs text-muted-foreground">AI Probability</span>
      </div>
    </div>
  );
}

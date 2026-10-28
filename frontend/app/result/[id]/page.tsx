"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ResultDashboard } from "@/components/dashboard/result-dashboard";
import { DetectionResult } from "@/types/analysis";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cached = sessionStorage.getItem(`result:${id}`);
    if (cached) {
      setResult(JSON.parse(cached));
      return;
    }
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    fetch(`${apiBase}/api/history/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Result not found");
        return res.json();
      })
      .then(setResult)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return <div className="mx-auto max-w-xl px-6 py-24 text-center text-muted-foreground">{error}</div>;
  }

  if (!result) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return <ResultDashboard result={result} />;
}

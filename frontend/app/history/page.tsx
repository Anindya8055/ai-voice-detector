"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchHistory } from "@/lib/api";
import { HistoryItem } from "@/types/analysis";
import { Card } from "@/components/ui/card";
import { riskColor } from "@/lib/utils";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory()
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-8 text-2xl font-bold tracking-tight">Detection History</h1>
      {loading && <p className="text-muted-foreground">Loading...</p>}
      {!loading && items.length === 0 && <p className="text-muted-foreground">No analyses yet.</p>}
      <div className="space-y-3">
        {items.map((item) => (
          <Link key={item.id} href={`/result/${item.id}`}>
            <Card className="flex items-center justify-between transition-colors hover:bg-muted/40">
              <div>
                <p className="font-medium">{item.filename}</p>
                <p className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${item.ai_probability >= 50 ? "text-danger" : "text-success"}`}>
                  {item.prediction}
                </p>
                <p className="text-xs text-muted-foreground">{item.ai_probability}% AI</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  { q: "How accurate is the detection?", a: "Accuracy depends on the audio quality and the sophistication of the synthesis method, but our model is trained to catch common vocoder artifacts like unnaturally stable pitch and spectral flatness." },
  { q: "What file formats are supported?", a: "MP3, WAV, M4A, AAC, FLAC, OGG, and WEBM. Unsupported codecs are automatically converted with FFmpeg." },
  { q: "Is my audio stored?", a: "Files are processed for analysis and retained only long enough to generate your report; you can request deletion at any time." },
  { q: "Can I use this via API?", a: "Yes — see the API Docs page for the full OpenAPI/Swagger reference and example requests." },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <h2 className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={f.q} className="overflow-hidden rounded-xl border border-border">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full items-center justify-between px-5 py-4 text-left font-medium"
            >
              {f.q}
              <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open === i && "rotate-180")} />
            </button>
            {open === i && (
              <p className="px-5 pb-4 text-sm text-muted-foreground">{f.a}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

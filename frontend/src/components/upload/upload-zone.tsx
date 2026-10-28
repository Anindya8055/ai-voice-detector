"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileAudio, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatBytes } from "@/lib/utils";
import { analyzeAudio } from "@/lib/api";
import { AnalyzingOverlay } from "./analyzing-overlay";

const ACCEPTED = {
  "audio/mpeg": [".mp3", ".mpga", ".mpeg", ".mpg"],
  "audio/wav": [".wav"],
  "audio/x-m4a": [".m4a"],
  "audio/aac": [".aac"],
  "audio/flac": [".flac"],
  "audio/ogg": [".ogg"],
  "audio/webm": [".webm"],
};

const MAX_SIZE = 100 * 1024 * 1024;

export function UploadZone() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    setError(null);
    if (rejected.length > 0) {
      setError(rejected[0].errors?.[0]?.message || "File rejected");
      return;
    }
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    multiple: false,
  });

  async function handleAnalyze() {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    try {
      const { result } = await analyzeAudio(file);
      sessionStorage.setItem(`result:${result.id}`, JSON.stringify(result));
      router.push(`/result/${result.id}`);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Please try again.");
      setAnalyzing(false);
    }
  }

  function clearFile() {
    setFile(null);
    setPreviewUrl(null);
    setError(null);
  }

  if (analyzing) return <AnalyzingOverlay />;

  return (
    <div>
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              {...getRootProps()}
              className={cn(
                "gradient-border relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/30 p-14 text-center transition-colors",
                isDragActive && "border-primary bg-primary/5"
              )}
              role="button"
              tabIndex={0}
              aria-label="Upload audio file"
            >
            <input {...getInputProps()} aria-label="File input" />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20"
            >
              <UploadCloud className="h-7 w-7 text-primary" aria-hidden />
            </motion.div>
            <p className="text-lg font-medium">
              {isDragActive ? "Drop your audio file here" : "Drag & drop an audio file"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              or click to browse — MP3, WAV, M4A, AAC, FLAC, OGG, WEBM, MPEG (max 100MB)
            </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass rounded-2xl p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileAudio className="h-6 w-6" />
                </div>
                <div>
                  <p className="max-w-[220px] truncate font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
              </div>
              <button
                onClick={clearFile}
                aria-label="Remove file"
                className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {previewUrl && (
              <audio controls src={previewUrl} className="mt-4 w-full" aria-label="Audio preview" />
            )}

            {error && (
              <p role="alert" className="mt-3 text-sm text-danger">{error}</p>
            )}

            <Button onClick={handleAnalyze} className="mt-5 w-full" size="lg">
              Analyze Voice
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {error && !file && (
        <p role="alert" className="mt-3 text-center text-sm text-danger">{error}</p>
      )}
    </div>
  );
}

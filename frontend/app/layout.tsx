import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://voiceguard.ai"),
  title: {
    default: "VoiceGuard AI — Detect AI-Generated Voices in Seconds",
    template: "%s | VoiceGuard AI",
  },
  description:
    "Upload any audio recording and instantly find out if it's AI-generated or human speech, with detailed forensic analysis, waveform and spectrogram visualization.",
  openGraph: {
    title: "VoiceGuard AI — Detect AI-Generated Voices in Seconds",
    description: "Premium AI voice detection with forensic-grade analysis.",
    type: "website",
    url: "https://voiceguard.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoiceGuard AI",
    description: "Detect AI-generated voices in seconds.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <div className="relative flex min-h-screen flex-col bg-grid-fade">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

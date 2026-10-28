import Link from "next/link";
import { AudioLines } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4" aria-label="Primary">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <AudioLines className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span>VoiceGuard AI</span>
        </Link>
        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <Link href="/#how-it-works" className="hover:text-foreground">How it works</Link>
          <Link href="/#faq" className="hover:text-foreground">FAQ</Link>
          <Link href="/history" className="hover:text-foreground">History</Link>
          <Link href="/docs" className="hover:text-foreground">API Docs</Link>
        </div>
        <ThemeToggle />
      </nav>
    </header>
  );
}

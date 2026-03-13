import type { ReactNode } from "react";
import { Link } from "wouter";
import { Hexagon } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Minimal header */}
      <header className="flex-shrink-0 px-6 py-5 border-b border-border/30">
        <Link href="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
          <span className="text-sm font-semibold tracking-tight">Sentinel</span>
        </Link>
      </header>

      {/* Auth content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </main>

      {/* Minimal footer */}
      <footer className="flex-shrink-0 px-6 py-4 border-t border-border/20">
        <p className="text-xs text-muted-foreground/60 text-center">
          Sentinel is operated by Gen2 Holdings Ltd. This platform is for information purposes only and does not constitute financial advice.
        </p>
      </footer>
    </div>
  );
}

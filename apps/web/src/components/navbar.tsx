"use client";

import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Compass,
  Cpu,
  Database,
  Download,
  Edit3,
  FlaskConical,
  GitCompare,
  Layers,
  Moon,
  Settings,
  Sun,
  Terminal,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    if (isLight) {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, [isLight]);

  const primaryNav = [
    { href: "/explore", label: "Explorer", icon: Compass },
    { href: "/lab", label: "Context Lab", icon: FlaskConical },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    {
      href: "/analytics/retention-matrix",
      label: "Retention Matrix",
      icon: BarChart3,
    },
    { href: "/analytics/distance", label: "Distance", icon: Activity },
    { href: "/failures", label: "Failures", icon: AlertTriangle },
    { href: "/compare", label: "Compare", icon: GitCompare },
    { href: "/annotations", label: "Annotations", icon: Edit3 },
    { href: "/research", label: "Research", icon: BookOpen },
    { href: "/models", label: "Models", icon: Cpu },
    { href: "/strategies", label: "Strategies", icon: Layers },
    { href: "/experiments", label: "Experiments", icon: Terminal },
    { href: "/datasets", label: "Datasets", icon: Database },
    { href: "/downloads", label: "Downloads", icon: Download },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1700px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold text-sm tracking-tight text-[var(--text-primary)] hover:opacity-90 shrink-0"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-cyan-400 to-violet-500 text-[10px] font-mono font-bold text-black shadow-sm">
              LC
            </span>
            <span>LongContext-Eval</span>
            <span className="hidden sm:inline-block rounded-full bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-cyan-400 border border-[var(--border)]">
              v1.0.0
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto py-1">
            {primaryNav.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href || pathname?.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md transition-colors shrink-0 ${
                    isActive
                      ? "bg-[var(--surface-elevated)] text-cyan-400 font-medium border border-[var(--border)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/settings"
            aria-label="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <button
            onClick={() => setIsLight(!isLight)}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {isLight ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

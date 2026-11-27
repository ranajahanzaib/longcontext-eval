import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background)] py-10 text-xs text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[var(--text-primary)]">
            LongContext-Eval
          </span>
          <span>&copy; {new Date().getFullYear()}</span>
          <span className="text-[var(--border)]">•</span>
          <span>Understanding conversations beyond the context window</span>
        </div>

        <div className="flex items-center gap-6">
          <Link
            href="/methodology"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Methodology
          </Link>
          <Link
            href="/benchmark"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Taxonomy
          </Link>
          <Link
            href="/downloads"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Citation & Data
          </Link>
          <a
            href="https://github.com/ranajahanzaib/longcontext-eval"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

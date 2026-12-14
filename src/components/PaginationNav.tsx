import Link from "next/link";

type Props = {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
  label: string;
};

export function PaginationNav({
  currentPage,
  totalPages,
  buildHref,
  label,
}: Props) {
  if (totalPages <= 1) return null;

  const prev = currentPage > 1 ? currentPage - 1 : null;
  const next = currentPage < totalPages ? currentPage + 1 : null;

  return (
    <nav
      className="mt-10 flex flex-wrap items-center justify-center gap-3"
      aria-label={label}
    >
      {prev ? (
        <Link
          href={buildHref(prev)}
          className="rounded-xl border border-white/10 bg-navy-light px-4 py-2 text-sm font-medium transition-colors hover:border-gold/40 hover:text-gold-light"
        >
          ← Previous
        </Link>
      ) : (
        <span className="rounded-xl border border-transparent px-4 py-2 text-sm text-muted/50">
          ← Previous
        </span>
      )}
      <span className="text-sm text-muted">
        Page {currentPage} of {totalPages}
      </span>
      {next ? (
        <Link
          href={buildHref(next)}
          className="rounded-xl border border-white/10 bg-navy-light px-4 py-2 text-sm font-medium transition-colors hover:border-gold/40 hover:text-gold-light"
        >
          Next →
        </Link>
      ) : (
        <span className="rounded-xl border border-transparent px-4 py-2 text-sm text-muted/50">
          Next →
        </span>
      )}
    </nav>
  );
}
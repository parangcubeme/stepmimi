import Link from "next/link";

export const PER_PAGE = 12;

/** Reads ?page=N and returns the slice of items for that page. */
export function paginate<T>(items: T[], pageParam: string | string[] | undefined) {
  const totalPages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const raw = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam);
  const page = Number.isInteger(raw) && raw >= 1 ? Math.min(raw, totalPages) : 1;
  return { page, totalPages, items: items.slice((page - 1) * PER_PAGE, page * PER_PAGE) };
}

/** Page numbers to show: always first and last, plus two either side of the current page. */
function pageNumbers(page: number, total: number): (number | "…")[] {
  const out: (number | "…")[] = [];
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 2) out.push(n);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

export default function Pagination({
  page,
  totalPages,
  basePath,
  prev = "‹ Prev",
  next = "Next ›",
  label = "Pages",
}: {
  page: number;
  totalPages: number;
  basePath: string;
  prev?: string;
  next?: string;
  label?: string;
}) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n === 1 ? basePath : `${basePath}?page=${n}`);
  return (
    <nav className="pagination" aria-label={label}>
      {page > 1 && <Link href={href(page - 1)} rel="prev" className="page-step">{prev}</Link>}
      {pageNumbers(page, totalPages).map((n, i) =>
        n === "…" ? (
          <span key={`gap-${i}`} className="page-gap">…</span>
        ) : n === page ? (
          <span key={n} className="page-num current" aria-current="page">{n}</span>
        ) : (
          <Link key={n} href={href(n)} className="page-num">{n}</Link>
        ),
      )}
      {page < totalPages && <Link href={href(page + 1)} rel="next" className="page-step">{next}</Link>}
    </nav>
  );
}

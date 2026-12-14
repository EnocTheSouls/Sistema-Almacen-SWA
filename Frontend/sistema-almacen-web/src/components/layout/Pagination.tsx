import type { HTMLAttributes } from "react";
import { forwardRef, useMemo } from "react";
import { Button } from "../ui/Button";

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (size: number) => void;
  showSizeChanger?: boolean;
  pageSizeOptions?: number[];
  compact?: boolean;
}

function ChevronIcon({ dir }: { dir: "left" | "right" | "first" | "last" }) {
  const d =
    dir === "left" ? "M15 18l-6-6 6-6" :
    dir === "right" ? "M9 6l6 6-6 6" :
    dir === "first" ? "M11 18l-6-6 6-6M18 18l-6-6 6-6" :
    "M13 6l6 6-6 6M6 6l6 6-6 6";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    showSizeChanger = false,
    pageSizeOptions = [10, 20, 50, 100],
    compact = false,
    className = "",
    style,
    ...props
  },
  ref
) {
  const pages = useMemo(() => {
    if (totalPages <= 1) return [] as (number | "ellipsis")[];
    const result: (number | "ellipsis")[] = [];
    const showPages = compact ? 3 : 5;
    const half = Math.floor(showPages / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + showPages - 1);
    if (end - start + 1 < showPages) start = Math.max(1, end - showPages + 1);
    if (start > 1) { result.push(1); if (start > 2) result.push("ellipsis"); }
    for (let i = start; i <= end; i++) result.push(i);
    if (end < totalPages) { if (end < totalPages - 1) result.push("ellipsis"); result.push(totalPages); }
    return result;
  }, [currentPage, totalPages, compact]);

  if (totalPages <= 1) return null;

  return (
    <nav
      ref={ref}
      className={className}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap",
        gap: compact ? "var(--space-1)" : "var(--space-2)", marginTop: "var(--space-4)", ...style,
      }}
      aria-label="Paginación"
      {...props}
    >
      {typeof totalItems === "number" && typeof itemsPerPage === "number" && (
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)", marginRight: "var(--space-4)" }}>
          <span>
            Mostrando <strong>{(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)}</strong> de <strong>{totalItems}</strong>
          </span>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
        <Button variant="ghost" size={compact ? "sm" : "md"} icon={<ChevronIcon dir="first" />} onClick={() => onPageChange(1)} disabled={currentPage === 1} aria-label="Primera página" />
        <Button variant="ghost" size={compact ? "sm" : "md"} icon={<ChevronIcon dir="left" />} onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Página anterior" />
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <span key={`ellipsis-${index}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0 var(--space-2)", color: "var(--color-text-muted)" }}>…</span>
          ) : (
            <Button key={page} variant={page === currentPage ? "primary" : "secondary"} size={compact ? "sm" : "md"} onClick={() => onPageChange(page)} style={{ minWidth: compact ? 32 : 40 }}>
              {page}
            </Button>
          )
        )}
        <Button variant="ghost" size={compact ? "sm" : "md"} icon={<ChevronIcon dir="right" />} onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Página siguiente" />
        <Button variant="ghost" size={compact ? "sm" : "md"} icon={<ChevronIcon dir="last" />} onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} aria-label="Última página" />
      </div>

      {showSizeChanger && typeof itemsPerPage === "number" && (
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginLeft: "var(--space-4)", fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)" }}>
          <span>Por página:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => { const newSize = Number(e.target.value); onItemsPerPageChange?.(newSize); onPageChange(1); }}
            style={{ padding: "var(--space-1) var(--space-8) var(--space-1) var(--space-2)", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", background: "var(--color-bg-surface)", color: "var(--color-text)", fontSize: "var(--font-size-sm)", cursor: "pointer" }}
          >
            {pageSizeOptions.map((size) => (<option key={size} value={size}>{size}</option>))}
          </select>
        </div>
      )}
    </nav>
  );
});

export default Pagination;

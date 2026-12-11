import type { HTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";
import { Button } from "../ui/Button";
import { ChevronLeft, ChevronRight, ChevronFirst, ChevronLast } from "lucide-react";

export interface PaginationProps extends HTMLAttributes<HTMLNavElement> {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;
  showSizeChanger?: boolean;
  pageSizeOptions?: number[];
  compact?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  showSizeChanger = false,
  pageSizeOptions = [10, 20, 50, 100],
  compact = false,
  className = "",
  style,
  ...props
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = useMemo(() => {
    const result: (number | "ellipsis")[] = [];
    const showPages = compact ? 3 : 5;
    const half = Math.floor(showPages / 2);

    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + showPages - 1);

    if (end - start + 1 < showPages) {
      start = Math.max(1, end - showPages + 1);
    }

    if (start > 1) {
      result.push(1);
      if (start > 2) result.push("ellipsis");
    }

    for (let i = start; i <= end; i++) {
      result.push(i);
    }

    if (end < totalPages) {
      if (end < totalPages - 1) result.push("ellipsis");
      result.push(totalPages);
    }

    return result;
  }, [currentPage, totalPages, compact]);

  return (
    <nav
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: compact ? "var(--space-1)" : "var(--space-2)",
        marginTop: "var(--space-4)",
        ...style,
      }}
      aria-label="Paginación"
      {...props}
    >
      {totalItems && itemsPerPage && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            fontSize: "var(--font-size-sm)",
            color: "var(--color-text-muted)",
            marginRight: "var(--space-4)",
          }}
        >
          <span>
            Mostrando{" "}
            <strong>
              {(currentPage - 1) * itemsPerPage + 1}–{" "}
              {Math.min(currentPage * itemsPerPage, totalItems)}
            </strong>{" "}
            de <strong>{totalItems}</strong>
          </span>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: compact ? "var(--space-1)" : "var(--space-1)" }}>
        <Button
          variant="ghost"
          size={compact ? "sm" : "md"}
          icon={<ChevronFirst size={16} strokeWidth={2.5} />}
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          aria-label="Primera página"
        />
        <Button
          variant="ghost"
          size={compact ? "sm" : "md"}
          icon={<ChevronLeft size={16} strokeWidth={2.5} />}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Página anterior"
        />

        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 var(--space-2)",
                color: "var(--color-text-muted)",
              }}
            >
              …
            </span>
          ) : (
            <Button
              key={page}
              variant={page === currentPage ? "primary" : "secondary"}
              size={compact ? "sm" : "md"}
              onClick={() => onPageChange(page as number)}
              style={{
                minWidth: compact ? "32px" : "40px",
              }}
            >
              {page}
            </Button>
          )
        )}

        <Button
          variant="ghost"
          size={compact ? "sm" : "md"}
          icon={<ChevronRight size={16} strokeWidth={2.5} />}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Página siguiente"
        />
        <Button
          variant="ghost"
          size={compact ? "sm" : "md"}
          icon={<ChevronLast size={16} strokeWidth={2.5} />}
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          aria-label="Última página"
        />
      </div>

      {showSizeChanger && itemsPerPage && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            marginLeft: "var(--space-4)",
            fontSize: "var(--font-size-sm)",
            color: "var(--color-text-muted)",
          }}
        >
          <span>Por página:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              const newSize = Number(e.target.value);
              onPageChange(1);
            }}
            style={{
              padding: "var(--space-1) var(--space-3) var(--space-1) var(--space-2)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius)",
              background: "var(--color-bg-surface)",
              color: "var(--color-text)",
              fontSize: "var(--font-size-sm)",
              cursor: "pointer",
              appearance: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right var(--space-2) center",
              paddingRight: "var(--space-8)",
            }}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}
    </nav>
  );
}

import { useMemo } from "react";

export default Pagination;
import type { HTMLAttributes, ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: "left" | "center" | "right";
  render?: (value: unknown, row: T, index: number) => ReactNode;
  sortable?: boolean;
}

export type SortDirection = "asc" | "desc" | null;

export interface TableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  sortBy?: string;
  sortDirection?: SortDirection;
  onSort?: (key: string, direction: SortDirection) => void;
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  rowClassName?: (row: T, index: number) => string;
  onRowClick?: (row: T, index: number) => void;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
  stickyHeader?: boolean;
  maxHeight?: string;
}

function SortIcon({ dir }: { dir: SortDirection }) {
  const up = dir === "asc" ? "currentColor" : "rgba(148,163,184,0.5)";
  const down = dir === "desc" ? "currentColor" : "rgba(148,163,184,0.5)";
  return (
    <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M6 1l3 4H3z" fill={up} />
      <path d="M6 15l-3-4h6z" fill={down} />
    </svg>
  );
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  sortBy,
  sortDirection = null,
  onSort,
  loading = false,
  emptyMessage = "No hay datos disponibles",
  emptyIcon,
  rowClassName,
  onRowClick,
  striped = true,
  hoverable = true,
  bordered = true,
  compact = false,
  stickyHeader = true,
  maxHeight,
  className = "",
  style,
  ...props
}: TableProps<T>) {
  const handleSort = (key: string) => {
    if (!onSort) return;
    if (sortBy === key) onSort(key, sortDirection === "asc" ? "desc" : "asc");
    else onSort(key, "asc");
  };

  const handleKeyDown = (event: React.KeyboardEvent, row: T, index: number) => {
    if ((event.key === "Enter" || event.key === " ") && onRowClick) { event.preventDefault(); onRowClick(row, index); }
  };

  if (loading) {
    return (
      <div style={{ position: "relative", minHeight: 200 }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.8)" }}>
          <div style={{ width: 32, height: 32, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "var(--space-10)", textAlign: "center", color: "var(--color-text-muted)" }}>
        {emptyIcon && <div style={{ marginBottom: "var(--space-4)", color: "var(--color-text-placeholder)" }}>{emptyIcon}</div>}
        <p style={{ margin: 0, fontSize: "var(--font-size-base)" }}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      style={{ overflowX: "auto", overflowY: maxHeight ? "auto" : "hidden", maxHeight, border: bordered ? "1px solid var(--color-border)" : "none", borderRadius: bordered ? "var(--radius-lg)" : 0, background: "var(--color-bg-surface)", ...style }}
      className={className}
      {...props}
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: compact ? "var(--font-size-sm)" : "var(--font-size-base)" }}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{ padding: compact ? "var(--space-2) var(--space-3)" : "var(--space-3) var(--space-4)", textAlign: column.align || "left", fontSize: "var(--font-size-xs)", fontWeight: "var(--font-weight-bold)", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--color-text-muted)", background: "var(--color-bg)", borderBottom: "2px solid var(--color-border)", whiteSpace: "nowrap", width: column.width, minWidth: column.minWidth, maxWidth: column.maxWidth, position: stickyHeader ? "sticky" : "static", top: 0, zIndex: stickyHeader ? "var(--z-sticky)" : "auto", userSelect: "none", cursor: column.sortable ? "pointer" : "default" }}
                onClick={() => column.sortable && handleSort(column.key)}
                onKeyDown={(e) => column.sortable && (e.key === "Enter" || e.key === " ") && handleSort(column.key)}
                tabIndex={column.sortable ? 0 : undefined}
                aria-sort={sortBy === column.key ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  {column.header}
                  {column.sortable && <SortIcon dir={sortBy === column.key ? sortDirection : null} />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => {
            const rowKey = keyExtractor(row, index);
            const isClickable = !!onRowClick;
            const customClass = rowClassName ? rowClassName(row, index) : "";
            return (
              <tr
                key={rowKey}
                style={{ background: striped && index % 2 === 1 ? "var(--color-bg)" : "transparent", transition: hoverable ? "background-color var(--transition-fast)" : "none", cursor: isClickable ? "pointer" : "default" }}
                onClick={() => isClickable && onRowClick(row, index)}
                onKeyDown={(e) => handleKeyDown(e, row, index)}
                tabIndex={isClickable ? 0 : undefined}
                className={customClass}
                onMouseEnter={(e) => { if (hoverable && !isClickable) e.currentTarget.style.background = "var(--color-bg-hover)"; }}
                onMouseLeave={(e) => { if (hoverable && !isClickable) e.currentTarget.style.background = striped && index % 2 === 1 ? "var(--color-bg)" : "transparent"; }}
              >
                {columns.map((column) => (
                  <td key={column.key} style={{ padding: compact ? "var(--space-2) var(--space-3)" : "var(--space-3) var(--space-4)", textAlign: column.align || "left", color: "var(--color-text-secondary)", borderBottom: bordered ? "1px solid var(--color-border)" : "none", verticalAlign: "middle", whiteSpace: "nowrap", width: column.width, minWidth: column.minWidth, maxWidth: column.maxWidth, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {column.render ? column.render((row as Record<string, unknown>)[column.key], row, index) : String((row as Record<string, unknown>)[column.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Table;

import type { HTMLAttributes, ReactNode } from "react";
import { Input } from "../ui/Input";
import { Select, SelectOption } from "../ui/Select";
import { Button } from "../ui/Button";

export interface FilterField {
  key: string;
  label: string;
  type: "text" | "select" | "date" | "number";
  placeholder?: string;
  options?: SelectOption[];
  defaultValue?: string | number;
}

export interface FiltersProps extends HTMLAttributes<HTMLDivElement> {
  fields: FilterField[];
  values: Record<string, string | number>;
  onChange: (key: string, value: string | number) => void;
  onClear?: () => void;
  onSubmit?: () => void;
  loading?: boolean;
  compact?: boolean;
  columns?: 1 | 2 | 3 | 4 | "auto";
  submitText?: string;
  clearText?: string;
}

export function Filters({
  fields,
  values,
  onChange,
  onClear,
  onSubmit,
  loading = false,
  compact = false,
  columns = "auto",
  submitText = "Filtrar",
  clearText = "Limpiar",
  className = "",
  style,
  ...props
}: FiltersProps) {
  const gridColumns = columns === "auto" ? "repeat(auto-fit, minmax(200px, 1fr))" : `repeat(${columns}, 1fr)`;

  const handleChange = (key: string, value: string | number) => {
    onChange(key, value);
  };

  return (
    <div
      className={className}
      style={{
        display: "grid",
        gridTemplateColumns: gridColumns,
        alignItems: "end",
        gap: compact ? "var(--space-2)" : "var(--space-3)",
        padding: compact ? "var(--space-3)" : "var(--space-4)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        background: "var(--color-bg)",
        ...style,
      }}
      {...props}
    >
      {fields.map((field) => (
        <div
          key={field.key}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-1)",
            minWidth: 0,
          }}
        >
          <label
            style={{
              fontSize: "var(--font-size-xs)",
              fontWeight: "var(--font-weight-bold)",
              color: "var(--color-text)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            {field.label}
          </label>
          {field.type === "select" ? (
            <Select
              options={field.options || []}
              placeholder={field.placeholder}
              value={String(values[field.key] ?? "")}
              onChange={(e) => handleChange(field.key, e.target.value)}
              disabled={loading}
              size={compact ? "sm" : "md"}
              fullWidth
            />
          ) : (
            <Input
              type={field.type}
              placeholder={field.placeholder}
              value={String(values[field.key] ?? "")}
              onChange={(e) => handleChange(field.key, e.target.value)}
              disabled={loading}
              size={compact ? "sm" : "md"}
              fullWidth
            />
          )}
        </div>
      ))}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
          flexWrap: "wrap",
        }}
      >
        {onSubmit && (
          <Button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            loading={loading}
            size={compact ? "sm" : "md"}
            fullWidth={compact}
          >
            {submitText}
          </Button>
        )}
        {onClear && (
          <Button
            type="button"
            variant="secondary"
            onClick={onClear}
            disabled={loading}
            size={compact ? "sm" : "md"}
            fullWidth={compact}
          >
            {clearText}
          </Button>
        )}
      </div>
    </div>
  );
}

export default Filters;
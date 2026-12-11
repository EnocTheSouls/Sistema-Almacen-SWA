import type { SelectHTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";

export type SelectSize = "sm" | "md" | "lg";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  size?: SelectSize;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

const sizeStyles: Record<SelectSize, string> = {
  sm: `
    padding: 6px 10px;
    font-size: var(--font-size-sm);
    min-height: 32px;
    border-radius: var(--radius-sm);
  `,
  md: `
    padding: 8px 12px;
    font-size: var(--font-size-base);
    min-height: 40px;
    border-radius: var(--radius);
  `,
  lg: `
    padding: 10px 14px;
    font-size: var(--font-size-lg);
    min-height: 48px;
    border-radius: var(--radius-lg);
  `,
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      hint,
      size = "md",
      fullWidth = true,
      options,
      placeholder,
      disabled,
      required,
      id,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    const selectId = id || `select-${Math.random().toString(36).slice(2, 9)}`;
    const errorId = error ? `${selectId}-error` : undefined;
    const hintId = hint ? `${selectId}-hint` : undefined;

    const hasError = !!error;
    const borderColor = hasError
      ? "var(--color-border-error)"
      : "var(--color-border)";
    const focusBorderColor = hasError
      ? "var(--color-error)"
      : "var(--color-border-focus)";
    const focusShadow = hasError
      ? "0 0 0 3px rgba(220, 38, 38, 0.2)"
      : "var(--focus-ring)";

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-1)",
          width: fullWidth ? "100%" : "auto",
        }}
      >
        {label && (
          <label
            htmlFor={selectId}
            style={{
              fontSize: "var(--font-size-sm)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--color-text)",
              lineHeight: "var(--line-height-tight)",
            }}
          >
            {label}
            {required && (
              <span
                style={{
                  color: "var(--color-error)",
                  marginLeft: "var(--space-1)",
                }}
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}
        <div style={{ position: "relative" }}>
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            aria-describedby={
              [errorId, hintId].filter(Boolean).join(" ") || undefined
            }
            className={className}
            style={{
              width: "100%",
              boxSizing: "border-box",
              appearance: "none",
              background: disabled
                ? "var(--color-bg-disabled)"
                : "var(--color-bg-surface)",
              color: "var(--color-text)",
              border: "1px solid",
              borderColor: borderColor,
              outline: "none",
              transition: "border-color var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast)",
              paddingRight: "var(--space-10)",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right var(--space-3) center",
              ...sizeStyles[size],
              ...style,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = focusBorderColor;
              e.currentTarget.style.boxShadow = focusShadow;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = borderColor;
              e.currentTarget.style.boxShadow = "none";
            }}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            style={{
              margin: 0,
              fontSize: "var(--font-size-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--color-error-text)",
              lineHeight: "var(--line-height-normal)",
            }}
          >
            {error}
          </p>
        )}
        {hint && !error && (
          <p
            id={hintId}
            style={{
              margin: 0,
              fontSize: "var(--font-size-xs)",
              color: "var(--color-text-muted)",
              lineHeight: "var(--line-height-normal)",
            }}
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
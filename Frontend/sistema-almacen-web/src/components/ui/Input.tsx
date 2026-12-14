import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  hint?: string;
  size?: InputSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const sizeStyles: Record<InputSize, React.CSSProperties> = {
  sm: { padding: "6px 10px", fontSize: "var(--font-size-sm)", minHeight: 32, borderRadius: "var(--radius-sm)" },
  md: { padding: "8px 12px", fontSize: "var(--font-size-base)", minHeight: 40, borderRadius: "var(--radius)" },
  lg: { padding: "10px 14px", fontSize: "var(--font-size-lg)", minHeight: 48, borderRadius: "var(--radius-lg)" },
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, size = "md", fullWidth = true, leftIcon, rightIcon, disabled, required, id, className = "", style, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const hasError = !!error;
  const borderColor = hasError ? "var(--color-border-error)" : "var(--color-border)";
  const focusBorderColor = hasError ? "var(--color-error)" : "var(--color-border-focus)";
  const focusShadow = hasError ? "0 0 0 3px rgba(220, 38, 38, 0.2)" : "var(--focus-ring)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", width: fullWidth ? "100%" : "auto" }}>
      {label && (
        <label htmlFor={inputId} style={{ fontSize: "var(--font-size-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text)", lineHeight: "var(--line-height-tight)" }}>
          {label}
          {required && <span style={{ color: "var(--color-error)", marginLeft: "var(--space-1)" }} aria-hidden="true">*</span>}
        </label>
      )}
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        {leftIcon && <span style={{ position: "absolute", left: "var(--space-3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-muted)", pointerEvents: "none" }} aria-hidden="true">{leftIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={hasError}
          aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
          className={className}
          style={{
            width: "100%", boxSizing: "border-box",
            background: disabled ? "var(--color-bg-disabled)" : "var(--color-bg-surface)",
            color: "var(--color-text)", border: `1px solid ${borderColor}`, outline: "none",
            transition: "border-color var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast)",
            paddingLeft: leftIcon ? "var(--space-10)" : undefined,
            paddingRight: rightIcon ? "var(--space-10)" : undefined,
            ...sizeStyles[size], ...style,
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = focusBorderColor; e.currentTarget.style.boxShadow = focusShadow; props.onFocus?.(e); }}
          onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.boxShadow = "none"; props.onBlur?.(e); }}
          {...props}
        />
        {rightIcon && <span style={{ position: "absolute", right: "var(--space-3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-muted)", pointerEvents: "none" }} aria-hidden="true">{rightIcon}</span>}
      </div>
      {error && <p id={errorId} role="alert" style={{ margin: 0, fontSize: "var(--font-size-xs)", fontWeight: "var(--font-weight-medium)", color: "var(--color-error-text)", lineHeight: "var(--line-height-normal)" }}>{error}</p>}
      {hint && !error && <p id={hintId} style={{ margin: 0, fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", lineHeight: "var(--line-height-normal)" }}>{hint}</p>}
    </div>
  );
});

export default Input;

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

export type IconButtonVariant = "default" | "primary" | "danger" | "ghost";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  "aria-label": string;
  loading?: boolean;
  children: ReactNode;
}

const variantBase: Record<IconButtonVariant, React.CSSProperties> = {
  default: { background: "var(--color-bg-surface)", color: "var(--color-text-secondary)", border: "1px solid var(--color-border)" },
  primary: { background: "var(--color-primary-light)", color: "var(--color-primary-text)", border: "1px solid var(--color-primary)" },
  danger: { background: "var(--color-error-light)", color: "var(--color-error-text)", border: "1px solid var(--color-error-border)" },
  ghost: { background: "transparent", color: "var(--color-text-muted)", border: "none" },
};

const variantHover: Record<IconButtonVariant, React.CSSProperties> = {
  default: { background: "var(--color-bg-hover)", borderColor: "var(--color-border-hover)", color: "var(--color-text)" },
  primary: { background: "var(--color-primary)", color: "var(--color-text-inverse)", borderColor: "var(--color-primary)" },
  danger: { background: "var(--color-error)", color: "var(--color-text-inverse)", borderColor: "var(--color-error)" },
  ghost: { background: "var(--color-bg-hover)", color: "var(--color-text)" },
};

const sizeStyles: Record<IconButtonSize, React.CSSProperties> = {
  sm: { width: 28, height: 28, borderRadius: "var(--radius-sm)" },
  md: { width: 36, height: 36, borderRadius: "var(--radius)" },
  lg: { width: 44, height: 44, borderRadius: "var(--radius-lg)" },
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    variant = "default",
    size = "md",
    "aria-label": ariaLabel,
    disabled,
    loading = false,
    children,
    className = "",
    style,
    type = "button",
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      className={className}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-disabled={isDisabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        opacity: isDisabled ? 0.55 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
        transition:
          "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast), opacity var(--transition-fast)",
        ...variantBase[variant],
        ...sizeStyles[size],
        ...style,
      }}
      onMouseEnter={(e) => {
        if (isDisabled) return;
        Object.assign(e.currentTarget.style, variantHover[variant]);
      }}
      onMouseLeave={(e) => {
        if (isDisabled) return;
        Object.assign(e.currentTarget.style, variantBase[variant]);
      }}
      onMouseDown={(e) => { if (!isDisabled) e.currentTarget.style.transform = "scale(0.96)"; }}
      onMouseUp={(e) => { if (!isDisabled) e.currentTarget.style.transform = "scale(1)"; }}
      {...props}
    >
      {loading ? (
        <span style={{ width: "1em", height: "1em", border: "2px solid currentColor", borderRightColor: "transparent", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} aria-hidden="true" />
      ) : (
        children
      )}
    </button>
  );
});

export default IconButton;

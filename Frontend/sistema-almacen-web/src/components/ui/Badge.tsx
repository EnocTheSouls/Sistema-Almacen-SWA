import type { HTMLAttributes } from "react";
import { forwardRef } from "react";

export type BadgeVariant = "default" | "primary" | "success" | "error" | "warning" | "info" | "neutral";
export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: { background: "var(--color-bg-hover)", color: "var(--color-text-secondary)", border: "1px solid var(--color-border)" },
  primary: { background: "var(--color-primary-light)", color: "var(--color-primary-text)", border: "1px solid var(--color-primary)" },
  success: { background: "var(--color-success-light)", color: "var(--color-success-text)", border: "1px solid var(--color-success-border)" },
  error: { background: "var(--color-error-light)", color: "var(--color-error-text)", border: "1px solid var(--color-error-border)" },
  warning: { background: "var(--color-warning-light)", color: "var(--color-warning-text)", border: "1px solid var(--color-warning-border)" },
  info: { background: "var(--color-info-light)", color: "var(--color-info-text)", border: "1px solid var(--color-info-border)" },
  neutral: { background: "var(--color-bg)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" },
};

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: { padding: "2px 8px", fontSize: "var(--font-size-xs)", borderRadius: "var(--radius-full)", minWidth: 20, height: 20 },
  md: { padding: "4px 10px", fontSize: "var(--font-size-sm)", borderRadius: "var(--radius-full)", minWidth: 24, height: 24 },
  lg: { padding: "6px 12px", fontSize: "var(--font-size-base)", borderRadius: "var(--radius-full)", minWidth: 28, height: 28 },
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "default", size = "md", dot = false, children, className = "", style, ...props },
  ref
) {
  return (
    <span
      ref={ref}
      className={className}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontWeight: "var(--font-weight-bold)", lineHeight: 1, whiteSpace: "nowrap",
        textTransform: "uppercase", letterSpacing: "0.02em",
        ...variantStyles[variant], ...sizeStyles[size], ...style,
      }}
      {...props}
    >
      {dot && <span style={{ width: size === "sm" ? 6 : size === "md" ? 7 : 8, height: size === "sm" ? 6 : size === "md" ? 7 : 8, borderRadius: "50%", background: "currentColor", marginRight: "var(--space-2)", flexShrink: 0 }} aria-hidden="true" />}
      {children}
    </span>
  );
});

export default Badge;

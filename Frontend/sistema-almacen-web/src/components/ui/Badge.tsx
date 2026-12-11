import type { HTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";

export type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "neutral";

export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: `
    background: var(--color-bg-hover);
    color: var(--color-text-secondary);
    border: 1px solid var(--color-border);
  `,
  primary: `
    background: var(--color-primary-light);
    color: var(--color-primary-text);
    border: 1px solid var(--color-primary);
  `,
  success: `
    background: var(--color-success-light);
    color: var(--color-success-text);
    border: 1px solid var(--color-success-border);
  `,
  error: `
    background: var(--color-error-light);
    color: var(--color-error-text);
    border: 1px solid var(--color-error-border);
  `,
  warning: `
    background: var(--color-warning-light);
    color: var(--color-warning-text);
    border: 1px solid var(--color-warning-border);
  `,
  info: `
    background: var(--color-info-light);
    color: var(--color-info-text);
    border: 1px solid var(--color-info-border);
  `,
  neutral: `
    background: var(--color-bg);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
  `,
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: `
    padding: 2px 8px;
    font-size: var(--font-size-xs);
    border-radius: var(--radius-full);
    min-width: 20px;
    height: 20px;
  `,
  md: `
    padding: 4px 10px;
    font-size: var(--font-size-sm);
    border-radius: var(--radius-full);
    min-width: 24px;
    height: 24px;
  `,
  lg: `
    padding: 6px 12px;
    font-size: var(--font-size-base);
    border-radius: var(--radius-full);
    min-width: 28px;
    height: 28px;
  `,
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = "default",
      size = "md",
      dot = false,
      children,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={className}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "var(--font-weight-bold)",
          lineHeight: 1,
          whiteSpace: "nowrap",
          textTransform: "uppercase" as const,
          letterSpacing: "0.02em",
          ...variantStyles[variant],
          ...sizeStyles[size],
          ...style,
        }}
        {...props}
      >
        {dot && (
          <span
            style={{
              width: size === "sm" ? "6px" : size === "md" ? "7px" : "8px",
              height: size === "sm" ? "6px" : size === "md" ? "7px" : "8px",
              borderRadius: "50%",
              background: "currentColor",
              marginRight: "var(--space-2)",
              flexShrink: 0,
            }}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export default Badge;
import type { ButtonHTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";

export type IconButtonVariant = "default" | "primary" | "danger" | "ghost";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  "aria-label": string;
  children: React.ReactNode;
}

const variantStyles: Record<IconButtonVariant, string> = {
  default: `
    background: var(--color-bg-surface);
    color: var(--color-text-secondary);
    border: 1px solid var(--color-border);
  `,
  primary: `
    background: var(--color-primary-light);
    color: var(--color-primary-text);
    border: 1px solid var(--color-primary);
  `,
  danger: `
    background: var(--color-error-light);
    color: var(--color-error-text);
    border: 1px solid var(--color-error-border);
  `,
  ghost: `
    background: transparent;
    color: var(--color-text-muted);
    border: none;
  `,
};

const sizeStyles: Record<IconButtonSize, string> = {
  sm: `
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
  `,
  md: `
    width: 36px;
    height: 36px;
    border-radius: var(--radius);
  `,
  lg: `
    width: 44px;
    height: 44px;
    border-radius: var(--radius-lg);
  `,
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = "default",
      size = "md",
      "aria-label": ariaLabel,
      disabled,
      loading = false,
      children,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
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
          transition: "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast), opacity var(--transition-fast)",
          ...variantStyles[variant],
          ...sizeStyles[size],
          ...style,
        }}
        onMouseEnter={(e) => {
          if (isDisabled) return;
          const currentStyle = e.currentTarget.style;
          if (variant === "default") {
            currentStyle.background = "var(--color-bg-hover)";
            currentStyle.borderColor = "var(--color-border-hover)";
            currentStyle.color = "var(--color-text)";
          } else if (variant === "primary") {
            currentStyle.background = "var(--color-primary)";
            currentStyle.color = "var(--color-text-inverse)";
            currentStyle.borderColor = "var(--color-primary)";
          } else if (variant === "danger") {
            currentStyle.background = "var(--color-error)";
            currentStyle.color = "var(--color-text-inverse)";
            currentStyle.borderColor = "var(--color-error)";
          } else if (variant === "ghost") {
            currentStyle.background = "var(--color-bg-hover)";
            currentStyle.color = "var(--color-text)";
          }
        }}
        onMouseLeave={(e) => {
          if (isDisabled) return;
          const currentStyle = e.currentTarget.style;
          if (variant === "default") {
            currentStyle.background = "var(--color-bg-surface)";
            currentStyle.borderColor = "var(--color-border)";
            currentStyle.color = "var(--color-text-secondary)";
          } else if (variant === "primary") {
            currentStyle.background = "var(--color-primary-light)";
            currentStyle.color = "var(--color-primary-text)";
            currentStyle.borderColor = "var(--color-primary)";
          } else if (variant === "danger") {
            currentStyle.background = "var(--color-error-light)";
            currentStyle.color = "var(--color-error-text)";
            currentStyle.borderColor = "var(--color-error-border)";
          } else if (variant === "ghost") {
            currentStyle.background = "transparent";
            currentStyle.color = "var(--color-text-muted)";
          }
        }}
        onMouseDown={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.transform = "scale(0.96)";
          }
        }}
        onMouseUp={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.transform = "scale(1)";
          }
        }}
        {...props}
      >
        {loading ? (
          <span
            style={{
              width: "1em",
              height: "1em",
              border: "2px solid currentColor",
              borderRightColor: "transparent",
              borderRadius: "50%",
              animation: "spin 0.75s linear infinite",
            }}
            aria-hidden="true"
          />
        ) : (
          children
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

export default IconButton;
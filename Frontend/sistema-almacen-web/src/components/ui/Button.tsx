import type { ButtonHTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    background: var(--color-primary);
    color: var(--color-text-inverse);
    border: none;
  `,
  secondary: `
    background: var(--color-bg-surface);
    color: var(--color-text-secondary);
    border: 1px solid var(--color-border);
  `,
  ghost: `
    background: transparent;
    color: var(--color-text-secondary);
    border: none;
  `,
  danger: `
    background: var(--color-error);
    color: var(--color-text-inverse);
    border: none;
  `,
  success: `
    background: var(--color-success);
    color: var(--color-text-inverse);
    border: none;
  `,
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: `
    padding: 6px 12px;
    font-size: var(--font-size-sm);
    min-height: 32px;
    border-radius: var(--radius-sm);
    gap: 6px;
  `,
  md: `
    padding: 8px 16px;
    font-size: var(--font-size-base);
    min-height: 40px;
    border-radius: var(--radius);
    gap: 8px;
  `,
  lg: `
    padding: 10px 20px;
    font-size: var(--font-size-lg);
    min-height: 48px;
    border-radius: var(--radius-lg);
    gap: 8px;
  `,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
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
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "inherit",
          fontWeight: "var(--font-weight-semibold)",
          lineHeight: 1,
          whiteSpace: "nowrap",
          width: fullWidth ? "100%" : "auto",
          opacity: isDisabled ? 0.55 : 1,
          cursor: isDisabled ? "not-allowed" : "pointer",
          transition: "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast), opacity var(--transition-fast)",
          ...style,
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
          <>
            {leftIcon && <span style={{ display: "flex", flexShrink: 0 }}>{leftIcon}</span>}
            {children}
            {rightIcon && <span style={{ display: "flex", flexShrink: 0 }}>{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
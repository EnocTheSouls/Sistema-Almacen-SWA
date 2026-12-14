import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: { background: "var(--color-primary)", color: "var(--color-text-inverse)", border: "none" },
  secondary: { background: "var(--color-bg-surface)", color: "var(--color-text-secondary)", border: "1px solid var(--color-border)" },
  ghost: { background: "transparent", color: "var(--color-text-secondary)", border: "none" },
  danger: { background: "var(--color-error)", color: "var(--color-text-inverse)", border: "none" },
  success: { background: "var(--color-success)", color: "var(--color-text-inverse)", border: "none" },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: { padding: "6px 12px", fontSize: "var(--font-size-sm)", minHeight: 32, borderRadius: "var(--radius-sm)", gap: 6 },
  md: { padding: "8px 16px", fontSize: "var(--font-size-base)", minHeight: 40, borderRadius: "var(--radius)", gap: 8 },
  lg: { padding: "10px 20px", fontSize: "var(--font-size-lg)", minHeight: 48, borderRadius: "var(--radius-lg)", gap: 8 },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    icon,
    leftIcon,
    rightIcon,
    disabled,
    children,
    className = "",
    style,
    type = "button",
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const resolvedLeftIcon = leftIcon ?? icon;

  return (
    <button
      ref={ref}
      type={type}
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
        transition:
          "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast), opacity var(--transition-fast)",
        ...variantStyles[variant],
        ...sizeStyles[size],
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
          {resolvedLeftIcon && <span style={{ display: "flex", flexShrink: 0 }}>{resolvedLeftIcon}</span>}
          {children}
          {rightIcon && <span style={{ display: "flex", flexShrink: 0 }}>{rightIcon}</span>}
        </>
      )}
    </button>
  );
});

export default Button;

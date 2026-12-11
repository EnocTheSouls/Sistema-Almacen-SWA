import type { HTMLAttributes, ReactNode } from "react";

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "full";
  padding?: "none" | "sm" | "md" | "lg";
}

const maxWidthStyles: Record<string, string> = {
  sm: "max-width: 640px;",
  md: "max-width: 896px;",
  lg: "max-width: 1152px;",
  xl: "max-width: 1400px;",
  full: "max-width: 100%;",
};

const paddingStyles: Record<string, string> = {
  none: "padding: 0;",
  sm: "padding: var(--space-4);",
  md: "padding: var(--space-6);",
  lg: "padding: var(--space-8);",
};

export function PageContainer({
  children,
  maxWidth = "xl",
  padding = "md",
  className = "",
  style,
  ...props
}: PageContainerProps) {
  return (
    <div
      className={className}
      style={{
        width: "100%",
        margin: "0 auto",
        boxSizing: "border-box",
        ...maxWidthStyles[maxWidth],
        ...paddingStyles[padding],
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: ReactNode;
  subtitle?: string;
}

export function SectionHeader({
  title,
  description,
  subtitle,
  action,
  className = "",
  style,
  ...props
}: SectionHeaderProps) {
  return (
    <div
      className={className}
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "var(--space-4)",
        flexWrap: "wrap",
        marginBottom: "var(--space-6)",
        ...style,
      }}
      {...props}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        {subtitle && (
          <span
            style={{
              display: "inline-block",
              fontSize: "var(--font-size-xs)",
              fontWeight: "var(--font-weight-bold)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--color-primary-text)",
              background: "var(--color-primary-light)",
              padding: "2px 8px",
              borderRadius: "var(--radius-full)",
              marginBottom: "var(--space-2)",
            }}
          >
            {subtitle}
          </span>
        )}
        <h1
          style={{
            margin: 0,
            fontSize: "var(--font-size-2xl)",
            fontWeight: "var(--font-weight-bold)",
            color: "var(--color-text)",
            lineHeight: "var(--line-height-tight)",
          }}
        >
          {title}
        </h1>
        {description && (
          <p
            style={{
              margin: "var(--space-2) 0 0",
              fontSize: "var(--font-size-base)",
              color: "var(--color-text-muted)",
              lineHeight: "var(--line-height-normal)",
              maxWidth: "720px",
            }}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <div style={{ flexShrink: 0, marginTop: "var(--space-2)" }}>
          {action}
        </div>
      )}
    </div>
  );
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  variant?: "default" | "outlined" | "elevated";
  padding?: "none" | "sm" | "md" | "lg";
}

export function CardSection({
  title,
  description,
  action,
  children,
  variant = "default",
  padding = "md",
  className = "",
  style,
  ...props
}: CardSectionProps) {
  const variantStyles: Record<string, string> = {
    default: `
      background: var(--color-bg-surface);
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-sm);
    `,
    outlined: `
      background: var(--color-bg-surface);
      border: 1px solid var(--color-border);
      box-shadow: none;
    `,
    elevated: `
      background: var(--color-bg-surface);
      border: none;
      box-shadow: var(--shadow);
    `,
  };

  const paddingStyles: Record<string, string> = {
    none: "padding: 0;",
    sm: "padding: var(--space-3);",
    md: "padding: var(--space-5);",
    lg: "padding: var(--space-6);",
  };

  return (
    <div
      className={className}
      style={{
        borderRadius: "var(--radius-xl)",
        ...variantStyles[variant],
        ...paddingStyles[padding],
        ...style,
      }}
      {...props}
    >
      {(title || action) && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "var(--space-4)",
            marginBottom: "var(--space-4)",
            paddingBottom: "var(--space-3)",
            borderBottom: "1px solid var(--color-border)",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            {title && (
              <h2
                style={{
                  margin: 0,
                  fontSize: "var(--font-size-lg)",
                  fontWeight: "var(--font-weight-bold)",
                  color: "var(--color-text)",
                  lineHeight: "var(--line-height-tight)",
                }}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                style={{
                  margin: "var(--space-1) 0 0",
                  fontSize: "var(--font-size-sm)",
                  color: "var(--color-text-muted)",
                  lineHeight: "var(--line-height-normal)",
                }}
              >
                {description}
              </p>
            )}
          </div>
          {action && <div style={{ flexShrink: 0 }}>{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  text?: string;
}

export function Divider({ text, className = "", style, ...props }: DividerProps) {
  return (
    <div
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-4)",
        margin: "var(--space-6) 0",
        color: "var(--color-text-muted)",
        fontSize: "var(--font-size-xs)",
        fontWeight: "var(--font-weight-semibold)",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        ...style,
      }}
      {...props}
    >
      <hr
        style={{
          flex: 1,
          border: "none",
          borderTop: "1px solid var(--color-border)",
          margin: 0,
        }}
      />
      {text && <span style={{ whiteSpace: "nowrap" }}>{text}</span>}
      <hr
        style={{
          flex: 1,
          border: "none",
          borderTop: "1px solid var(--color-border)",
          margin: 0,
        }}
      />
    </div>
  );
}

export default PageContainer;
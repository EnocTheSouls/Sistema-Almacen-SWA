import type { HTMLAttributes, ForwardedRef } from "react";
import { forwardRef } from "react";

export type CardVariant = "default" | "outlined" | "elevated";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
}

const variantStyles: Record<CardVariant, string> = {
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
  md: "padding: var(--space-4);",
  lg: "padding: var(--space-6);",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "default",
      padding = "md",
      children,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={className}
        style={{
          borderRadius: "var(--radius-lg)",
          ...variantStyles[variant],
          ...paddingStyles[padding],
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ children, className = "", style, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "var(--space-4)",
        marginBottom: "var(--space-4)",
        paddingBottom: "var(--space-3)",
        borderBottom: "1px solid var(--color-border)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4;
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ level = 3, children, className = "", style, ...props }, ref) => {
    const Tag = `h${level}` as keyof JSX.IntrinsicElements;
    return (
      <Tag
        ref={ref}
        className={className}
        style={{
          margin: 0,
          fontSize:
            level === 1
              ? "var(--font-size-3xl)"
              : level === 2
              ? "var(--font-size-2xl)"
              : level === 3
              ? "var(--font-size-xl)"
              : "var(--font-size-lg)",
          fontWeight: "var(--font-weight-bold)",
          color: "var(--color-text)",
          lineHeight: "var(--line-height-tight)",
          ...style,
        }}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);

CardTitle.displayName = "CardTitle";

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ children, className = "", style, ...props }, ref) => (
    <p
      ref={ref}
      className={className}
      style={{
        margin: "var(--space-1) 0 0",
        fontSize: "var(--font-size-sm)",
        color: "var(--color-text-muted)",
        lineHeight: "var(--line-height-normal)",
        ...style,
      }}
      {...props}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = "CardDescription";

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ children, className = "", style, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{ ...style }}
      {...props}
    >
      {children}
    </div>
  )
);

CardContent.displayName = "CardContent";

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ children, className = "", style, ...props }, ref) => (
    <div
      ref={ref}
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "var(--space-3)",
        marginTop: "var(--space-4)",
        paddingTop: "var(--space-3)",
        borderTop: "1px solid var(--color-border)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = "CardFooter";

export default Card;
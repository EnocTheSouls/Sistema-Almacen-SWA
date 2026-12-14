import type { HTMLAttributes } from "react";
import { forwardRef, createElement } from "react";

export type CardVariant = "default" | "outlined" | "elevated";
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
}

const variantStyles: Record<CardVariant, React.CSSProperties> = {
  default: { background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" },
  outlined: { background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", boxShadow: "none" },
  elevated: { background: "var(--color-bg-surface)", border: "none", boxShadow: "var(--shadow)" },
};
const paddingStyles: Record<string, React.CSSProperties> = {
  none: { padding: 0 }, sm: { padding: "var(--space-3)" }, md: { padding: "var(--space-4)" }, lg: { padding: "var(--space-6)" },
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "default", padding = "md", children, className = "", style, ...props }, ref
) {
  return (
    <div ref={ref} className={className} style={{ borderRadius: "var(--radius-lg)", ...variantStyles[variant], ...paddingStyles[padding], ...style }} {...props}>
      {children}
    </div>
  );
});

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader({ children, className = "", style, ...props }, ref) {
  return (
    <div ref={ref} className={className} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-4)", marginBottom: "var(--space-4)", paddingBottom: "var(--space-3)", borderBottom: "1px solid var(--color-border)", ...style }} {...props}>
      {children}
    </div>
  );
});

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> { level?: 1 | 2 | 3 | 4; }
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle({ level = 3, children, className = "", style, ...props }, ref) {
  const tag = `h${level}`;
  return createElement(tag, {
    ref,
    className,
    style: {
      margin: 0,
      fontSize: level === 1 ? "var(--font-size-3xl)" : level === 2 ? "var(--font-size-2xl)" : level === 3 ? "var(--font-size-xl)" : "var(--font-size-lg)",
      fontWeight: "var(--font-weight-bold)", color: "var(--color-text)", lineHeight: "var(--line-height-tight)", ...style,
    },
    ...props,
  }, children);
});

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;
export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(function CardDescription({ children, className = "", style, ...props }, ref) {
  return <p ref={ref} className={className} style={{ margin: "var(--space-1) 0 0", fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)", lineHeight: "var(--line-height-normal)", ...style }} {...props}>{children}</p>;
});

export type CardContentProps = HTMLAttributes<HTMLDivElement>;
export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent({ children, className = "", style, ...props }, ref) {
  return <div ref={ref} className={className} style={{ ...style }} {...props}>{children}</div>;
});

export type CardFooterProps = HTMLAttributes<HTMLDivElement>;
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter({ children, className = "", style, ...props }, ref) {
  return <div ref={ref} className={className} style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)", paddingTop: "var(--space-3)", borderTop: "1px solid var(--color-border)", ...style }} {...props}>{children}</div>;
});

export default Card;

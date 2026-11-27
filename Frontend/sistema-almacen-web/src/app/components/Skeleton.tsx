import type { CSSProperties } from "react";

type SkeletonProps = {
  width?: number | string;
  height?: number | string;
  radius?: number;
  style?: CSSProperties;
};

export function Skeleton({
  width = "100%",
  height = 16,
  radius = 8,
  style,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width,
        height,
        borderRadius: radius,
        background:
          "linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 37%, #e2e8f0 63%)",
        backgroundSize: "400% 100%",
        animation: "swaShimmer 1.2s ease-in-out infinite",
        ...style,
      }}
    />
  );
}

export function SkeletonTable({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div style={{ display: "grid", gap: 10, width: "100%" }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          style={{ display: "flex", gap: 12, alignItems: "center" }}
        >
          {Array.from({ length: cols }).map((__, c) => (
            <Skeleton
              key={c}
              width={`${100 / cols}%`}
              height={18}
              style={{ flex: 1 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export const skeletonKeyframes = `
@keyframes swaShimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
@keyframes swaToastIn {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes swaSpin {
  to { transform: rotate(360deg); }
}`;
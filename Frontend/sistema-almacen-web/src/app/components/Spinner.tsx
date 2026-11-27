type SpinnerProps = {
  size?: number;
  color?: string;
  label?: string;
};

export function Spinner({
  size = 22,
  color = "#2563eb",
  label = "Cargando...",
}: SpinnerProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        color: "#64748b",
        fontSize: 14,
      }}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          border: `3px solid #e2e8f0`,
          borderTopColor: color,
          borderRadius: "50%",
          animation: "swaSpin 0.8s linear infinite",
          display: "inline-block",
        }}
      />
      <span>{label}</span>
    </div>
  );
}
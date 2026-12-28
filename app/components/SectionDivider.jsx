export default function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      style={{
        width: "100%",
        maxWidth: 1180,
        margin: "0 auto",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
      <span
        style={{
          width: 6,
          height: 6,
          transform: "rotate(45deg)",
          background: "var(--accent)",
          opacity: 0.7,
        }}
      />
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    </div>
  );
}

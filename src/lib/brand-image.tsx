/** Ícone do app desenhado em JSX pro ImageResponse (sol + onda) */
export function BrandIcon({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        background: "#0b6e8a",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: size * 0.28,
          top: size * 0.18,
          width: size * 0.44,
          height: size * 0.44,
          borderRadius: "50%",
          background: "#ffb020",
        }}
      />
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <path d="M0 21c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3v11H0z" fill="#fff8ef" />
      </svg>
    </div>
  );
}

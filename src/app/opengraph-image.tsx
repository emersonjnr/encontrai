import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "encontrAI: onde tá bombando agora na Baixada Santista";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #0b6e8a 0%, #075169 100%)",
          color: "white",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: -80, top: -80, width: 360, height: 360, borderRadius: "50%", background: "#ffb020" }} />
        <div style={{ fontSize: 40, fontWeight: 700, color: "#d9f1f6" }}>Verão na Baixada ☀️</div>
        <div style={{ display: "flex", fontSize: 110, fontWeight: 800, marginTop: 10 }}>
          encontr<span style={{ color: "#ff5f45" }}>AI</span>
        </div>
        <div style={{ fontSize: 44, marginTop: 20, maxWidth: 900 }}>
          Onde tá bombando agora em Santos, São Vicente, Praia Grande e Guarujá
        </div>
      </div>
    ),
    size,
  );
}

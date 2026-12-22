import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#7a1116", color: "#caa63d", fontFamily: "Georgia, serif" }}>
        <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 1 }}>E</div>
        <div style={{ fontSize: 25, letterSpacing: 5, color: "#ffffff" }}>VERSE</div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}

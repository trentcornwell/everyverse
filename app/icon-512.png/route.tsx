import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#7a1116", color: "#caa63d", fontFamily: "Georgia, serif" }}>
        <div style={{ fontSize: 277, fontWeight: 700, lineHeight: 1 }}>E</div>
        <div style={{ fontSize: 67, letterSpacing: 13, color: "#ffffff" }}>VERSE</div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}

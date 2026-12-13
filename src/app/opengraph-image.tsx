import { ImageResponse } from "next/og";

export const alt = "R// project index by Ricky Joe Sanglay";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b0b0d", color: "#f2f2f2", width: "100%", height: "100%", padding: 60, border: "16px solid #a83259" }}>
      <div style={{ display: "flex", fontSize: 90, fontWeight: 700, letterSpacing: -11 }}>R<span style={{ color: "#e85d91" }}>{"//"}</span></div>
      <div style={{ display: "flex", flexDirection: "column", borderTop: "2px dashed #e85d91", paddingTop: 28 }}>
        <div style={{ fontSize: 28, color: "#d9a0b5" }}>RICKY JOE SANGLAY</div>
        <div style={{ fontSize: 106, letterSpacing: -7, fontWeight: 700 }}>PROJECT INDEX</div>
      </div>
    </div>,
    size,
  );
}

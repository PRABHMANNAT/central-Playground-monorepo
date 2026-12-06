import { ImageResponse } from "next/og";
export const alt = "Playground — know what to test next.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#e3edb9",
          color: "#192720",
          padding: 68,
        }}
      >
        <div style={{ fontSize: 42, fontWeight: 700 }}>✳ playground</div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 95,
            fontWeight: 700,
            lineHeight: 1.01,
          }}
        >
          <span>Know what to</span>
          <span>test next.</span>
        </div>
        <div style={{ fontSize: 26 }}>
          Product and market research for founders
        </div>
      </div>
    ),
    size,
  );
}

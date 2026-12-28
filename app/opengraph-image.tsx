import { ImageResponse } from "next/og";

export const alt = "ToolDrop — Verified Power Tool Deals";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#111827",
          color: "white",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            color: "#f59e0b",
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          TOOLDROP
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>
            Verified power tool deals
          </div>
          <div style={{ fontSize: 32, color: "#cbd5e1" }}>
            Battery bundles, free-tool promos, and Thursday picks.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#f59e0b" }}>
          gettooldrop.com
        </div>
      </div>
    ),
    size,
  );
}

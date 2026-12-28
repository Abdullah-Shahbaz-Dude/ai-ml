import { ImageResponse } from "next/og";

export const alt =
  "Theory of Intelligence — First-Principles AI & STEM Education";
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #070B14 0%, #0F172A 55%, #0D3B3E 100%)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#00D2B4",
          }}
        >
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              background: "#00D2B4",
            }}
          />
          <span>Theory of Intelligence</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              maxWidth: "980px",
            }}
          >
            First-Principles AI &amp; STEM Education
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#CBD5E1",
              maxWidth: "920px",
            }}
          >
            Continuous physics, multivariable derivations, PyTorch from scratch,
            interactive 3D labs, and solved board STEM curricula.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.25)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          <span>www.theoryofintelligence.com</span>
          <span style={{ color: "#00D2B4", fontWeight: 700 }}>
            AI Tracks • STEM Academy • 3D Labs • Test Sessions
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}

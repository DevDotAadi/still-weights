import { BrandMark } from "@/components/BrandMark";
import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Still Weights | What remains in a neural network after training ends?";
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
          backgroundColor: "#FBFBFB",
          color: "#0A0A0A",
          padding: "72px",
          border: "1px solid #DEDDD7",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#505050",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><BrandMark size={44} />Still Weights</div>
          <span>Independent AI Research</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 64,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              fontFamily: "sans-serif",
              maxWidth: "960px",
            }}
          >
            What remains in a neural network after training ends?
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#505050",
              maxWidth: "780px",
              lineHeight: 1.45,
            }}
          >
            stillweights.org
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #DEDDD7",
            paddingTop: "24px",
            fontSize: 18,
            color: "#505050",
          }}
        >
          <span>An AI research initiative by Aditya Singh</span>

        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/BrandMark";

export const runtime = "edge";

export const alt = "Still Weights — Independent AI Research";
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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FBFBFB",
          color: "#0A0A0A",
          fontFamily: "sans-serif",
          padding: "72px",
        }}
      >
        <BrandMark size={76} />
        <div
          style={{
            marginTop: "28px",
            fontSize: "84px",
            fontWeight: 500,
            letterSpacing: "-0.045em",
            lineHeight: 1,
            color: "#0A0A0A",
          }}
        >
          Still Weights
        </div>
        <div
          style={{
            marginTop: "24px",
            fontSize: "26px",
            fontWeight: 400,
            letterSpacing: "-0.02em",
            lineHeight: 1.35,
            color: "#636363",
            textAlign: "center",
            maxWidth: "820px",
          }}
        >
          What remains in a neural network after training ends?
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

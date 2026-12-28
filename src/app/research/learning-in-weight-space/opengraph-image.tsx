import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/BrandMark";

export const runtime = "edge";

export const alt = "Learning in Weight Space | Still Weights";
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "24px",
            fontWeight: 500,
            letterSpacing: "-0.03em",
            color: "#0A0A0A",
          }}
        >
          <BrandMark size={28} />
          <span>Still Weights</span>
        </div>
        <div
          style={{
            marginTop: "36px",
            fontSize: "52px",
            fontWeight: 500,
            letterSpacing: "-0.035em",
            lineHeight: 1.12,
            color: "#0A0A0A",
            textAlign: "center",
            maxWidth: "920px",
          }}
        >
          Can we predict the mistakes a neural network will make just by looking at its weights?
        </div>
        <div
          style={{
            marginTop: "28px",
            fontSize: "22px",
            fontWeight: 400,
            letterSpacing: "-0.015em",
            color: "#636363",
          }}
        >
          Learning in Weight Space · An essay by Aditya Singh
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

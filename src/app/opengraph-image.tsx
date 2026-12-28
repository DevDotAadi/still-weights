import { ImageResponse } from "next/og";
import { BRAND_MARK_BAR_HEIGHT, BRAND_MARK_ROWS } from "@/components/BrandMark";

export const runtime = "edge";

export const alt = "Still Weights";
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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A0A0A",
          color: "#FBFBFB",
          fontFamily: "sans-serif",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "32px",
          }}
        >
          <svg width="88" height="88" viewBox="0 0 100 100" fill="#FBFBFB">
            {BRAND_MARK_ROWS.map((row) => (
              <g key={row.y}>
                <rect
                  x={row.leftX}
                  y={row.y}
                  width={row.leftWidth}
                  height={BRAND_MARK_BAR_HEIGHT}
                />
                <rect
                  x={row.rightX}
                  y={row.y}
                  width={row.rightWidth}
                  height={BRAND_MARK_BAR_HEIGHT}
                />
              </g>
            ))}
          </svg>
          <div
            style={{
              fontSize: "108px",
              fontWeight: 500,
              letterSpacing: "-0.045em",
              lineHeight: 1,
              color: "#FBFBFB",
            }}
          >
            Still Weights
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

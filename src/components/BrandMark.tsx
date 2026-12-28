interface BrandMarkProps {
  className?: string;
  size?: number;
}

export const BRAND_MARK_LEFT = 6;
export const BRAND_MARK_RIGHT = 94;
export const BRAND_MARK_GAP = 14;
export const BRAND_MARK_CENTER = 50;
export const BRAND_MARK_AMPLITUDE = 19;
export const BRAND_MARK_BAR_HEIGHT = 9;
export const BRAND_MARK_ROW_COUNT = 6;

export function getBrandBarGeometry(rowIndex: number, phase = 0) {
  const y = 8 + rowIndex * 15;
  const angle = (2 * Math.PI * (rowIndex + 0.5)) / BRAND_MARK_ROW_COUNT - phase;
  const gapCenter = BRAND_MARK_CENTER - BRAND_MARK_AMPLITUDE * Math.cos(angle);
  const gapStart = gapCenter - BRAND_MARK_GAP / 2;
  const rightX = gapStart + BRAND_MARK_GAP;

  return {
    y,
    leftX: BRAND_MARK_LEFT,
    leftWidth: Number((gapStart - BRAND_MARK_LEFT).toFixed(2)),
    rightX: Number(rightX.toFixed(2)),
    rightWidth: Number((BRAND_MARK_RIGHT - rightX).toFixed(2)),
  };
}

export const BRAND_MARK_ROWS = Array.from({ length: BRAND_MARK_ROW_COUNT }, (_, index) =>
  getBrandBarGeometry(index, 0)
);

export function BrandMark({ className, size = 34 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="currentColor"
      className={className ? `brand-mark ${className}` : "brand-mark"}
      aria-hidden="true"
    >
      {BRAND_MARK_ROWS.map((row, index) => (
        <g key={row.y}>
          <rect
            data-brand-bar={`${index}-l`}
            x={row.leftX}
            y={row.y}
            width={row.leftWidth}
            height={BRAND_MARK_BAR_HEIGHT}
          />
          <rect
            data-brand-bar={`${index}-r`}
            x={row.rightX}
            y={row.y}
            width={row.rightWidth}
            height={BRAND_MARK_BAR_HEIGHT}
          />
        </g>
      ))}
    </svg>
  );
}

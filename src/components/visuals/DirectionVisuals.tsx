"use client";

import React from "react";

/**
 * 01 / Weight-Space Learning
 * Layered topographic density contours representing structured parameter slices.
 */
export function WeightSpaceVisual() {
  const rings = Array.from({ length: 9 }, (_, i) => i);

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
      <svg
        viewBox="0 0 360 210"
        className="h-auto w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Topographic contour diagram representing density slices of neural network weights"
      >
        {/* Subtle crosshair ticks */}
        {[60, 120, 180, 240, 300].map((x) =>
          [42, 105, 168].map((y) => (
            <g key={`${x}-${y}`} stroke="#DEDDD7" strokeWidth="0.9">
              <line x1={x - 3} y1={y} x2={x + 3} y2={y} />
              <line x1={x} y1={y - 3} x2={x} y2={y + 3} />
            </g>
          ))
        )}

        {/* Principal axes */}
        <line x1="20" y1="105" x2="340" y2="105" stroke="#DEDDD7" strokeDasharray="2 4" />
        <line x1="180" y1="16" x2="180" y2="194" stroke="#DEDDD7" strokeDasharray="2 4" />

        {/* Nested harmonic contour ellipses (primary lobe) */}
        {rings.map((i) => {
          const rx = 18 + i * 13;
          const ry = 11 + i * 7.5;
          const rot = -18 + i * 1.4;
          const opacity = (0.85 - i * 0.08).toFixed(2);
          return (
            <ellipse
              key={i}
              cx={(152 + i * 2.2).toFixed(1)}
              cy={(108 - i * 1.1).toFixed(1)}
              rx={rx}
              ry={ry}
              transform={`rotate(${rot.toFixed(1)} ${(152 + i * 2.2).toFixed(1)} ${(108 - i * 1.1).toFixed(1)})`}
              stroke="#171717"
              strokeWidth={i === 0 ? 1.25 : 0.85}
              strokeOpacity={opacity}
            />
          );
        })}

        {/* Secondary density cluster */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={`b-${i}`}
            cx={246}
            cy={86}
            rx={10 + i * 9.5}
            ry={8 + i * 6.5}
            transform="rotate(24 246 86)"
            stroke="#171717"
            strokeWidth="0.75"
            strokeOpacity={(0.62 - i * 0.1).toFixed(2)}
            strokeDasharray={i % 2 === 1 ? "3 2" : undefined}
          />
        ))}

        {/* Highlighted ridge vector */}
        <path
          d="M96 138 C 138 112, 168 92, 246 86"
          stroke="#171717"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <circle cx="152" cy="108" r="2.8" fill="#171717" />
        <circle cx="246" cy="86" r="2.8" fill="#F7F6F2" stroke="#171717" strokeWidth="1.2" />

        {/* Technical labels */}
        <text x="16" y="24" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          p(w | θ)
        </text>
        <text x="292" y="196" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          slice 01
        </text>
        <text x="158" y="102" fill="#171717" fontSize="8" fontFamily="Geist Mono, monospace">
          μ₀
        </text>
        <text x="253" y="83" fill="#171717" fontSize="8" fontFamily="Geist Mono, monospace">
          μ₁
        </text>
      </svg>
    </div>
  );
}

/**
 * 02 / Model Diagnostics
 * Spectral singular-value profile contrasting nominal decay with an anomalous bump.
 */
export function DiagnosticsVisual() {
  const nominalBars = [
    118, 98, 82, 69, 59, 51, 45, 40, 36, 33, 30, 27, 25, 22, 20, 18, 17, 15, 14, 13, 12, 11, 10, 9,
  ];
  // Illustrative schematic showing an anomalous spectral spike at indices 12-15
  const anomalyIndices = new Set([12, 13, 14]);

  const nominalPath = nominalBars
    .map((h, i) => {
      const x = 36 + i * 12.6;
      const y = 166 - h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
      <svg
        viewBox="0 0 360 210"
        className="h-auto w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Schematic singular-value spectrum showing nominal decay and a highlighted anomaly window"
      >
        {/* Horizontal guide lines */}
        {[46, 86, 126, 166].map((y) => (
          <line key={y} x1="28" y1={y} x2="340" y2={y} stroke="#ECEBE6" strokeWidth="1" />
        ))}
        {/* Axes */}
        <line x1="28" y1="26" x2="28" y2="166" stroke="#C9C7BE" strokeWidth="1" />
        <line x1="28" y1="166" x2="340" y2="166" stroke="#C9C7BE" strokeWidth="1" />

        {/* Highlighted inspection band */}
        <rect
          x="181"
          y="34"
          width="40"
          height="132"
          fill="#171717"
          fillOpacity="0.045"
          stroke="#C9C7BE"
          strokeDasharray="2 3"
        />

        {/* Spectrum bars */}
        {nominalBars.map((baseH, i) => {
          const isAnom = anomalyIndices.has(i);
          const h = isAnom ? baseH + (i === 13 ? 42 : 24) : baseH;
          const x = 34 + i * 12.6;
          return (
            <rect
              key={i}
              x={x.toFixed(1)}
              y={166 - h}
              width="4"
              height={h}
              fill={isAnom ? "#171717" : "#A3A29B"}
              fillOpacity={isAnom ? 0.92 : 0.45}
            />
          );
        })}

        {/* Expected nominal decay envelope */}
        <path d={nominalPath} stroke="#171717" strokeWidth="1.1" strokeDasharray="3 2" />

        {/* Annotation */}
        <line x1="201" y1="84" x2="226" y2="56" stroke="#171717" strokeWidth="0.9" />
        <circle cx="201" cy="84" r="2.2" fill="#171717" />
        <text x="230" y="59" fill="#171717" fontSize="8.5" fontFamily="Geist Mono, monospace">
          anomaly window
        </text>
        <text x="34" y="24" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          σᵢ (schematic)
        </text>
        <text x="302" y="184" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          rank k
        </text>
      </svg>
    </div>
  );
}

/**
 * 03 / Model Repair
 * Vector displacement field converging toward a target invariant subspace.
 */
export function RepairVisual() {
  const cols = 12;
  const rows = 7;
  const arrows: React.ReactNode[] = [];

  const cx = 180;
  const cy = 105;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = 36 + c * 26;
      const y = 30 + r * 25;
      const dx = cx - x;
      const dy = cy - y;
      const dist = Math.hypot(dx, dy) || 1;
      const normX = dx / dist;
      const normY = dy / dist;

      // Blend radial pull toward invariant ellipse with subtle rotational tangent
      const pull = Math.min(1, Math.abs(dist - 46) / 68);
      const vx = normX * pull * 0.85 - normY * (1 - pull) * 0.6;
      const vy = normY * pull * 0.85 + normX * (1 - pull) * 0.6;
      const mag = Math.hypot(vx, vy) || 1;
      const len = 7 + pull * 6;
      const ex = (x + (vx / mag) * len).toFixed(2);
      const ey = (y + (vy / mag) * len).toFixed(2);
      const opacity = (0.25 + pull * 0.65).toFixed(2);

      arrows.push(
        <g key={`${r}-${c}`} stroke="#171717" strokeOpacity={opacity} strokeWidth="0.95">
          <line x1={x} y1={y} x2={ex} y2={ey} />
          <circle cx={ex} cy={ey} r="1.15" fill="#171717" fillOpacity={opacity} stroke="none" />
        </g>
      );
    }
  }

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
      <svg
        viewBox="0 0 360 210"
        className="h-auto w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Vector field diagram illustrating targeted weight correction toward a stable subspace"
      >
        {/* Target invariant subspace ring */}
        <circle
          cx={cx}
          cy={cy}
          r="46"
          stroke="#171717"
          strokeWidth="1.2"
          strokeDasharray="3 3"
          strokeOpacity="0.6"
        />
        <circle cx={cx} cy={cy} r="2.5" fill="#171717" />

        {arrows}

        <text x="16" y="20" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          w′ = w + Δw
        </text>
        <text x="270" y="198" fill="#777772" fontSize="8.5" fontFamily="Geist Mono, monospace">
          Δw localized
        </text>
      </svg>
    </div>
  );
}

export function DirectionVisualBySlug({ slug }: { slug: string }) {
  if (slug === "model-diagnostics") return <DiagnosticsVisual />;
  if (slug === "model-repair") return <RepairVisual />;
  return <WeightSpaceVisual />;
}

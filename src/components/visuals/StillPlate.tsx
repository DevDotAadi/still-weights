import Image from "next/image";

interface Callout {
  ax: number; // anchor on specimen (viewBox 805x453)
  ay: number;
  lx: number; // label anchor x
  ly: number; // label anchor y
  cx: number; // bezier control point x
  cy: number; // bezier control point y
  align: "left" | "right";
}

// Hand-placed spline callouts pinned directly to ridges of our generated specimen plate
const CALLOUTS: Callout[] = [
  { ax: 446, ay: 178, lx: 120, ly: 72, cx: 286, cy: 102, align: "left" },
  { ax: 446, ay: 178, lx: 58, ly: 158, cx: 244, cy: 186, align: "left" },
  { ax: 446, ay: 178, lx: 144, ly: 248, cx: 288, cy: 242, align: "left" },
  { ax: 446, ay: 178, lx: 84, ly: 332, cx: 256, cy: 318, align: "left" },
  { ax: 562, ay: 216, lx: 692, ly: 66, cx: 612, cy: 128, align: "right" },
  { ax: 562, ay: 216, lx: 748, ly: 132, cx: 646, cy: 168, align: "right" },
  { ax: 562, ay: 216, lx: 754, ly: 278, cx: 656, cy: 254, align: "right" },
  { ax: 562, ay: 216, lx: 720, ly: 368, cx: 632, cy: 336, align: "right" },
];

export default function StillPlate() {
  return (
    <div className="relative w-full overflow-hidden bg-[#050505] aspect-[16/9]">
      <Image
        priority
        fill
        sizes="(max-width: 767px) 100vw, (max-width: 1505px) 66vw, 948px"
        src="/images/weight-specimen-plate.png"
        alt="Illustration of a folded membrane with two marked points on its ridges."
        className="object-cover brightness-[1.15] contrast-[1.08]"
      />

      {/* Fine vector archival reticle, crosshair grid and spline coordinate leaders */}
      <svg
        viewBox="0 0 805 453"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Crosshair coordinate lattice */}
        <g stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="0.75">
          {[42, 102, 162, 222, 282, 342, 402, 462, 522, 582, 642, 702, 762].map(
            (x) =>
              [42, 98, 154, 210, 266, 322, 378, 434].map((y) => (
                <g key={`${x}-${y}`}>
                  <line x1={x - 3.2} y1={y} x2={x + 3.2} y2={y} />
                  <line x1={x} y1={y - 3.2} x2={x} y2={y + 3.2} />
                </g>
              ))
          )}
        </g>

        {/* Faint sweeping orbital measurement arcs */}
        <circle
          cx="402"
          cy="226"
          r="158"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="0.75"
          strokeDasharray="2 5"
        />
        <circle
          cx="402"
          cy="226"
          r="248"
          stroke="#FFFFFF"
          strokeOpacity="0.11"
          strokeWidth="0.75"
          strokeDasharray="1 7"
        />

        {/* Delicate tick marks along upper arc */}
        <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="0.75">
          {[-68, -58, -48, -38, -28, -18, 18, 28, 38, 48, 58, 68].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const r1 = 154;
            const r2 = 162;
            const x1 = (402 + Math.cos(rad) * r1).toFixed(1);
            const y1 = (226 + Math.sin(rad) * r1).toFixed(1);
            const x2 = (402 + Math.cos(rad) * r2).toFixed(1);
            const y2 = (226 + Math.sin(rad) * r2).toFixed(1);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </g>

        {/* Fine curved cubic splines + monospace coordinates */}
        {CALLOUTS.map((c) => {
          const lineEndX = c.align === "left" ? c.lx + 50 : c.lx - 6;
          return (
            <g key={c.lx}>
              <path
                d={`M ${c.ax} ${c.ay} Q ${c.cx} ${c.cy} ${lineEndX} ${c.ly}`}
                stroke="#FFFFFF"
                strokeOpacity="0.46"
                strokeWidth="0.75"
              />
              {/* Tiny square marker at label tail */}
              <rect
                x={c.align === "left" ? c.lx - 4 : lineEndX - 1.5}
                y={c.ly - 1.5}
                width="3"
                height="3"
                fill="#FFFFFF"
                fillOpacity="0.88"
              />
              {/* Monospace numerical coordinate */}
              <text
                x={c.align === "left" ? c.lx : c.lx - 3}
                y={c.ly - 5}
                fill="#FFFFFF"
                fillOpacity="0.86"
                fontSize="10.5"
                className="font-mono"
                letterSpacing="0.02em"
                textAnchor={c.align === "left" ? "start" : "end"}
              >
                {c.lx},{c.ly}
              </text>
            </g>
          );
        })}

        {/* Two pinned focal reticles sitting on luminous ridges of the specimen */}
        {[
          { x: 446, y: 178 },
          { x: 562, y: 216 },
        ].map((pt) => (
          <g key={`${pt.x}-${pt.y}`}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="5.5"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="0.9"
            />
            <line
              x1={pt.x - 9}
              y1={pt.y}
              x2={pt.x + 9}
              y2={pt.y}
              stroke="#FFFFFF"
              strokeOpacity="0.9"
              strokeWidth="0.9"
            />
            <line
              x1={pt.x}
              y1={pt.y - 9}
              x2={pt.x}
              y2={pt.y + 9}
              stroke="#FFFFFF"
              strokeOpacity="0.9"
              strokeWidth="0.9"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

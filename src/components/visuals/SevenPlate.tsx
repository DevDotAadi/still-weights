// Sample two pen strokes at character-cell centres. Density follows the
// distance from the pen and its changing width, not a model prediction.
type Point = [number, number, number];

function strokeDistance(x: number, y: number, points: Point[]) {
  let nearest = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [a, b, radius] = points[i - 1];
    const dx = points[i][0] - a, dy = points[i][1] - b;
    const t = Math.min(1, Math.max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(x - a - dx * t, y - b - dy * t);
    nearest = Math.min(nearest, d - radius - t * (points[i][2] - radius));
  }
  return nearest;
}

const strokes: Point[][] = [
  [[7,14,1],[6,9,2.7],[7,6,3.1],[16,7,3.4],[26,7,3.3],[40,5,3.8],
   [35,13,3.3],[27,26,3.7],[21,39,4],[17,50,3.7],[16,57,1.5]],
  [[56,11,1],[57,6,3.2],[66,6,3.5],[76,7,3.6],[91,6,3.4],
   [84,16,3.3],[77,28,3.8],[71,40,4.1],[67,51,3.5],[67,57,1.3]],
  [[60,31,1],[67,30,2.7],[78,29,2.6],[89,27,1.1]],
];

const ink = "  .:;-=+*#%@";
const plate = Array.from({ length: 40 }, (_, row) =>
  Array.from({ length: 98 }, (_, col) => {
    const d = Math.min(...strokes.map(s => strokeDistance(col, row * 1.58, s)));
    const grain = Math.sin(col * 311 + row * 71) * Math.cos(row * 23 - col * 37);
    const tone = 0.59 - d * 0.135 + grain * 0.24;
    return ink[Math.max(0, Math.min(ink.length - 1, Math.floor(tone * ink.length)))];
  }).join("")
).join("\n");

export function SevenPlate() {
  return (
    <div className="seven-plate" role="img" aria-label="Two handwritten sevens drawn in type. Only the one on the right has a crossbar.">
      <pre aria-hidden="true">{plate}</pre>
    </div>
  );
}

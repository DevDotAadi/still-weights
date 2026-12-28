import Link from "next/link";
import styles from "./StudyDiagram.module.css";

function WeightMatrices() {
  return (
    <svg viewBox="0 0 100 64" aria-hidden="true">
      {[0, 1, 2].map(layer => (
        <g key={layer} transform={`translate(${12 + layer * 10} ${2 + layer * 7})`}>
          <rect width="56" height="46" fill="var(--bg)" stroke="#888" />
          {Array.from({ length: 80 }, (_, i) => (
            <rect key={i} x={3.5 + i % 10 * 5} y={3.5 + Math.floor(i / 10) * 5}
              width="4" height="4" opacity={0.12 + 0.8 * Math.sin(i * 4 + layer) ** 2} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function LayerSummaries() {
  return (
    <svg viewBox="0 0 100 64" fill="none" aria-hidden="true">
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(6 ${20 + i * 20})`}>
          <path d="M0 0H88" stroke="#aaa" />
          {Array.from({ length: 29 }, (_, j) => {
            const height = 16 * Math.exp(-(((j - 14) / (4 + i * 2)) ** 2));
            return <path key={j} d={`M${2 + j * 3} 0v-${height}`} stroke="#8699b4" strokeWidth="2" />;
          })}
          <path d="M44 0V-18" stroke="currentColor" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

function Prediction() {
  return (
    <svg viewBox="0 0 100 64" aria-hidden="true">
      {[12, 32, 52].map(y => (
        <g key={y}>
          <path d={`M12 ${y}L49 17 M12 ${y}L49 47`} stroke="#888" fill="none" />
          <circle cx="12" cy={y} r="4" />
        </g>
      ))}
      {[17, 47].map(y => (
        <g key={y}>
          <path d={`M49 ${y}L87 32`} stroke="currentColor" />
          <circle cx="49" cy={y} r="5" fill="var(--selection)" />
        </g>
      ))}
      <circle cx="87" cy="32" r="6" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 34 12" fill="none" aria-hidden="true">
      <path d="M0 6H32M27 1l5 5-5 5" stroke="#777" />
    </svg>
  );
}

export function StudyDiagram() {
  return (
    <figure className={styles.figure}>
      <figcaption>
        <strong>Weights as data</strong>
        <Link className="inline-ref" href="/research/learning-in-weight-space#network">Try the network demo</Link>
      </figcaption>
      <div className={styles.flow}>
        <div><WeightMatrices />Final weights</div>
        <Arrow />
        <div><LayerSummaries />Layer summaries</div>
        <Arrow />
        <div><Prediction />Prediction model</div>
      </div>
      <p>In this example, a second model uses the spread of weights in each layer to estimate how often a reader will get a postcode right.</p>
    </figure>
  );
}

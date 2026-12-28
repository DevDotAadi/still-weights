"use client";

import { useState } from "react";
import styles from "./WeightNetwork.module.css";

// Row-major W₁ (3 × 2) followed by W₂ (1 × 3). No biases.
const initial = [2, -1, -1, 3, 1, 1, 1, 2, -1];
const inputs = [2, 1];
const hidden = ["A", "B", "C"];
const inputNames = ["x₁", "x₂"];
const ys = [48, 120, 192];

function connection(i: number) {
  return i < 6
    ? inputNames[i % 2] + " → " + hidden[Math.floor(i / 2)]
    : hidden[i - 6] + " → y";
}

export function WeightNetwork() {
  const [weights, setWeights] = useState(initial);
  const [selected, setSelected] = useState(0);
  const values = hidden.map((_, i) =>
    Math.max(0, weights[i * 2] * inputs[0] + weights[i * 2 + 1] * inputs[1])
  );
  const output = values.reduce((sum, value, i) => sum + weights[i + 6] * value, 0);
  const node = selected < 6 ? Math.floor(selected / 2) : selected - 6;

  function term(i: number, value: number, first = false) {
    const weight = weights[i];
    const sign = weight < 0 ? "−" : first ? "" : "+";
    const coefficient = sign + (first ? "" : "\u2009") + Math.abs(weight);
    return (
      <span>
        {i === selected ? <mark>{coefficient}</mark> : coefficient}
        ×{value}
      </span>
    );
  }

  function cell(i: number) {
    return (
      <button key={i} type="button" aria-pressed={selected === i}
        aria-label={`Weight ${connection(i)}, ${weights[i]}`} onClick={() => setSelected(i)}>
        {weights[i]}
      </button>
    );
  }

  return (
    <figure className={`essay-figure ${styles.figure}`} id="network">
      <figcaption>Fig. 1. A nine-weight network</figcaption>
      <small>Select a weight, then move the slider. Follow the highlighted connection to see how the output changes.</small>
      <svg viewBox="0 0 430 240" role="img"
        aria-label={`Inputs 2 and 1. Hidden units A, B and C give ${values.join(", ")}. Output ${output}.`}>
        {weights.map((w, i) => {
          const incoming = i < 6;
          const y = ys[incoming ? Math.floor(i / 2) : i - 6];
          return (
            <line key={i} x1={incoming ? 56 : 215} y1={incoming ? 81 + 78 * (i % 2) : y}
              x2={incoming ? 215 : 374} y2={incoming ? y : 120}
              stroke={i === selected ? "var(--selection)" : "#aaa"} strokeWidth={i === selected ? 4 : 1.3}
              strokeDasharray={w < 0 ? "6 4" : w === 0 ? "1 5" : undefined} />
          );
        })}
        {[...inputs, ...values, output].map((value, i) => {
          const x = i < 2 ? 56 : i === 5 ? 374 : 215;
          const y = i < 2 ? 81 + 78 * i : i === 5 ? 120 : ys[i - 2];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="21" stroke="#222" strokeWidth="1.5" fill={i === 5 ? "#111" : "var(--bg)"} />
              <text y="6" fill={i === 5 ? "white" : "#111"}>{value}</text>
              <text y="-28" fill="#555">{[...inputNames, ...hidden, "y"][i]}</text>
            </g>
          );
        })}
      </svg>
      <div className={styles.matrices}>
        <div>Inputs → hidden
          <div className={styles.matrix}>{weights.slice(0, 6).map((_, i) => cell(i))}</div>
        </div>
        <div>Hidden → output
          <div className={styles.matrix}>{weights.slice(6).map((_, i) => cell(i + 6))}</div>
        </div>
      </div>
      <div className={styles.controls}>
        <label htmlFor="weight">{connection(selected)} = {weights[selected]}</label>
        <input id="weight" type="range" min="-3" max="3" step="1" value={weights[selected]}
          onChange={event => setWeights(weights.map((w, i) => i === selected ? Number(event.target.value) : w))} />
        <button className="inline-ref" type="button" onClick={() => { setWeights(initial); setSelected(0); }}>Reset</button>
      </div>
      <output aria-live="polite">
        {hidden[node]} = max(0, {term(2 * node, inputs[0], true)} {term(2 * node + 1, inputs[1])}) = {values[node]}
        <br />y = {term(6, values[0], true)} {term(7, values[1])} {term(8, values[2])} = {output}
      </output>
      <small>The weights are hand-picked. Solid lines are positive, dashed lines are negative and dotted lines are zero.</small>
    </figure>
  );
}

const digits = "1234567777";
const answers = [
  { name: "Reader A", predictions: "1234564477" },
  { name: "Reader B", predictions: "1234567744" },
];

export function ReaderComparison() {
  return (
    <figure className="essay-figure comparison">
      <figcaption>Fig. 2. Two ways to score 8/10</figcaption>
      <small>A hypothetical test on ten digits</small>
      <table>
        <thead>
          <tr>
            <th scope="col">Input</th>
            <th scope="col" className="grouped">1–6</th>
            {Array.from(digits, (digit, i) => (
              <th scope="col" className={i < 6 ? "individual" : undefined} key={i}>
                {i < 6 ? digit : (
                  <svg viewBox="0 0 24 28" role="img" aria-label={i < 8 ? "Seven" : "Crossed seven"}>
                    <path d={i % 2 ? "M4 6L20 4Q10 17 9 24" : "M4 8V4L20 5Q12 15 8 24"} />
                    {i >= 8 && <path d="M6 15L19 13" />}
                  </svg>
                )}
              </th>
            ))}
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {answers.map(({name, predictions}) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td className="grouped">{Array.from(predictions.slice(0, 6)).filter((p, i) => p === digits[i]).length}/6</td>
              {Array.from(predictions, (p, i) => (
                <td className={i < 6 ? "individual" : undefined} key={i}><span className={p === digits[i] ? "" : "error"}>{p}</span></td>
              ))}
              <td>{Array.from(predictions).filter((p, i) => p === digits[i]).length}/{digits.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>Outlined answers are mistakes. Reader A misses both plain sevens. Reader B misses both crossed sevens.</small>
    </figure>
  );
}

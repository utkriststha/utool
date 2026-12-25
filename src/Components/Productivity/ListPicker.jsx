import useStored from "../../hooks/useStored";
import { useEffect, useRef, useState } from "react";
import { randomInteger } from "../../lib/productivity";
import "./productivity.css";

export default function ListPicker() {
  const [text, setText] = useStored(
    "utool.picker.text",
    "Utkrist\nAlex\nJamie\nTaylor\nMorgan",
  );
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState("");
  const [spinning, setSpinning] = useState(false);
  const timeout = useRef();
  useEffect(() => () => clearTimeout(timeout.current), []);
  const entries = text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const colors = ["#f5cf72", "#dae1bb", "#e8aa95", "#b4ced3", "#d7bedc"];
  const background = entries.length
    ? `conic-gradient(${entries.map((_, i) => `${colors[i % colors.length]} ${(i * 360) / entries.length}deg ${((i + 1) * 360) / entries.length}deg`).join(",")})`
    : "#dae1bb";
  function spin() {
    const index = randomInteger(0, entries.length - 1);
    const target = (360 - ((index + 0.5) * 360) / entries.length) % 360;
    setRotation(rotation + 1800 + ((target - (rotation % 360) + 360) % 360));
    setResult("");
    setSpinning(true);
    timeout.current = setTimeout(() => {
      setResult(entries[index]);
      setSpinning(false);
    }, 3200);
  }
  return (
    <div className="form-layout">
      <section className="panel stack">
        <label className="field">
          Names or choices, one per line
          <textarea
            rows="10"
            value={text}
            disabled={spinning}
            onChange={(e) => {
              setText(e.target.value);
              setResult("");
            }}
          />
        </label>
        <p>
          {entries.length} entries. Each line has an equal chance; duplicates
          count separately.
        </p>
        <button
          className="primary"
          disabled={!entries.length || spinning}
          onClick={spin}
        >
          {spinning ? "Spinning…" : "Spin the wheel"}
        </button>
      </section>
      <section className="panel stack picker-result">
        <div className="wheel-wrap">
          <span className="wheel-pointer" aria-hidden="true">
            ▼
          </span>
          <div
            className="picker-wheel"
            aria-hidden="true"
            style={{ background, transform: `rotate(${rotation}deg)` }}
          >
            {entries.length <= 16 &&
              entries.map((entry, i) => (
                <span
                  key={i}
                  style={{
                    transform: `rotate(${((i + 0.5) * 360) / entries.length}deg) translateY(-85px)`,
                  }}
                >
                  {entry.slice(0, 12)}
                </span>
              ))}
          </div>
        </div>
        <output className="time-result" aria-live="polite">
          {result || (spinning ? "Choosing…" : "Your next pick awaits.")}
        </output>
      </section>
    </div>
  );
}

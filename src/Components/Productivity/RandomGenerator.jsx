import useStored from "../../hooks/useStored";
import { useEffect, useRef, useState } from "react";
import { randomInteger } from "../../lib/productivity";
import "./productivity.css";

const diePips = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
};
export default function RandomGenerator() {
  const [min, setMin] = useStored("utool.random.min", "1");
  const [max, setMax] = useStored("utool.random.max", "100");
  const [result, setResult] = useState("—");
  const [error, setError] = useState("");
  const [die, setDie] = useState(1);
  const [dieResult, setDieResult] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [coinResult, setCoinResult] = useState(null);
  const [flipping, setFlipping] = useState(false);
  const [coinRotation, setCoinRotation] = useState(0);
  const timers = useRef({});
  useEffect(() => {
    const pending = timers.current;
    return () => {
      clearInterval(pending.dieFrames);
      clearTimeout(pending.dieEnd);
      clearTimeout(pending.coinEnd);
    };
  }, []);

  function generate(event) {
    event.preventDefault();
    try {
      setResult(String(randomInteger(min, max)));
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }
  function roll() {
    if (rolling) return;
    const outcome = randomInteger(1, 6);
    setRolling(true);
    timers.current.dieFrames = setInterval(
      () => setDie((previous) => (previous % 6) + 1),
      90,
    );
    timers.current.dieEnd = setTimeout(() => {
      clearInterval(timers.current.dieFrames);
      setDie(outcome);
      setDieResult(outcome);
      setRolling(false);
    }, 1000);
  }
  function flip() {
    if (flipping) return;
    const outcome = randomInteger(0, 1);
    setFlipping(true);
    setCoinRotation(
      (previous) =>
        previous + 1800 + ((outcome * 180 - (previous % 360) + 360) % 360),
    );
    timers.current.coinEnd = setTimeout(() => {
      setCoinResult(outcome === 0 ? "Heads" : "Tails");
      setFlipping(false);
    }, 1400);
  }

  return (
    <div className="stack random-tools">
      <section
        className="panel random-row"
        aria-labelledby="random-number-title"
      >
        <form className="stack" onSubmit={generate}>
          <div className="stack random-heading">
            <p className="eyebrow">01 / Pick a number</p>
            <h2 id="random-number-title">Random number</h2>
            <p>Choose your range. Both ends are included.</p>
          </div>
          <div className="field-row">
            <label className="field">
              Minimum
              <input
                type="number"
                step="1"
                value={min}
                onChange={(e) => setMin(e.target.value)}
                required
              />
            </label>
            <label className="field">
              Maximum
              <input
                type="number"
                step="1"
                value={max}
                onChange={(e) => setMax(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="actions">
            <button className="primary">Generate number</button>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </form>
        <div className="random-stage number-stage">
          <p className="eyebrow">Your number</p>
          <output className="result-value" aria-live="polite">
            {result}
          </output>
        </div>
      </section>
      <section className="panel random-row" aria-labelledby="random-die-title">
        <div className="stack">
          <div className="stack random-heading">
            <p className="eyebrow">02 / Let it roll</p>
            <h2 id="random-die-title">Roll a die</h2>
            <p>One die. Six sides. Give it a tumble.</p>
          </div>
          <div className="actions">
            <button className="primary" disabled={rolling} onClick={roll}>
              {rolling ? "Rolling…" : "Roll a die"}
            </button>
          </div>
        </div>
        <div className="random-stage">
          <div
            className={`die-visual${rolling ? " is-rolling" : ""}`}
            aria-hidden="true"
          >
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                className={
                  diePips[die].includes(i + 1) ? "die-pip visible" : "die-pip"
                }
              />
            ))}
          </div>
          <output className="random-caption" aria-live="polite">
            {rolling
              ? "Rolling…"
              : dieResult
                ? `You rolled ${dieResult}`
                : "Ready to roll"}
          </output>
        </div>
      </section>
      <section className="panel random-row" aria-labelledby="random-coin-title">
        <div className="stack">
          <div className="stack random-heading">
            <p className="eyebrow">03 / Take a chance</p>
            <h2 id="random-coin-title">Flip a coin</h2>
            <p>Heads or tails? Let the coin decide.</p>
          </div>
          <div className="actions">
            <button className="primary" disabled={flipping} onClick={flip}>
              {flipping ? "Flipping…" : "Flip a coin"}
            </button>
          </div>
        </div>
        <div className="random-stage coin-stage">
          <div
            className={`coin-toss${flipping ? " is-flipping" : ""}`}
            aria-hidden="true"
          >
            <div
              className="coin-visual"
              style={{ transform: `rotateY(${coinRotation}deg)` }}
            >
              <div className="coin-face coin-heads">
                <span>H</span>
                <small>Heads</small>
              </div>
              <div className="coin-face coin-tails">
                <span>T</span>
                <small>Tails</small>
              </div>
            </div>
          </div>
          <output className="random-caption" aria-live="polite">
            {flipping ? "Flipping…" : coinResult || "Ready to flip"}
          </output>
        </div>
      </section>
    </div>
  );
}

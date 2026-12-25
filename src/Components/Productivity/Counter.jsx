import { useState } from "react";
import { changeCount } from "../../lib/tools";
import "./counter.css";

export default function Counter() {
  const [count, setCount] = useState(0);
  const [addAmount, setAddAmount] = useState("5");
  const [subAmount, setSubAmount] = useState("5");
  const [error, setError] = useState("");
  function change(amount, direction) {
    try {
      setCount(changeCount(count, amount, direction));
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <section className="panel counter">
      <p className="eyebrow">COUNT</p>
      <output className="count" aria-live="polite">
        {count}
      </output>
      <div className="counter-controls">
        <button aria-label="Decrease by one" onClick={() => change(1, -1)}>
          −
        </button>
        <button
          className="primary"
          aria-label="Increase by one"
          onClick={() => change(1, 1)}
        >
          +
        </button>
      </div>
      <div className="counter-steps">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            change(addAmount, 1);
          }}
        >
          <label className="field">
            Add amount
            <input
              type="number"
              min="1"
              step="1"
              value={addAmount}
              onChange={(event) => setAddAmount(event.target.value)}
              required
            />
          </label>
          <button type="submit">Add</button>
        </form>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            change(subAmount, -1);
          }}
        >
          <label className="field">
            Subtract amount
            <input
              type="number"
              min="1"
              step="1"
              value={subAmount}
              onChange={(event) => setSubAmount(event.target.value)}
              required
            />
          </label>
          <button type="submit">Subtract</button>
        </form>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button
        onClick={() => {
          setCount(0);
          setError("");
        }}
      >
        Reset count
      </button>
    </section>
  );
}

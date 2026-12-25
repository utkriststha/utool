import useStored from "../../../hooks/useStored";
import { useState } from "react";
import { calculateBmi } from "../../../lib/tools";

const empty = { weight: "", height: "", inches: "0" };
export default function BMI() {
  const [unit, setUnit] = useStored("utool.bmi.unit", "metric", (value) =>
    ["metric", "imperial"].includes(value),
  );
  const [values, setValues] = useStored("utool.bmi.values", empty);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  function reset() {
    setValues(empty);
    setResult(null);
    setError("");
  }
  function change(name, value) {
    setValues({ ...values, [name]: value });
    setResult(null);
    setError("");
  }
  function submit(event) {
    event.preventDefault();
    try {
      setResult(calculateBmi({ unit, ...values }));
      setError("");
    } catch (error) {
      setResult(null);
      setError(error.message);
    }
  }
  return (
    <div className="form-layout">
      <form className="panel stack" onSubmit={submit}>
        <div className="segmented" aria-label="Measurement system">
          {["metric", "imperial"].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={unit === value}
              onClick={() => {
                if (unit !== value) {
                  setUnit(value);
                  reset();
                }
              }}
            >
              {value === "metric" ? "Metric" : "Imperial"}
            </button>
          ))}
        </div>
        <label className="field">
          Weight ({unit === "metric" ? "kg" : "lb"})
          <input
            type="number"
            step="any"
            required
            value={values.weight}
            placeholder={unit === "metric" ? "e.g. 70" : "e.g. 154"}
            onChange={(event) => change("weight", event.target.value)}
          />
        </label>
        <div className="field-row">
          <label className="field">
            Height ({unit === "metric" ? "cm" : "ft"})
            <input
              type="number"
              step={unit === "metric" ? "any" : "1"}
              required
              value={values.height}
              placeholder={unit === "metric" ? "e.g. 175" : "e.g. 5"}
              onChange={(event) => change("height", event.target.value)}
            />
          </label>
          {unit === "imperial" && (
            <label className="field">
              Inches
              <input
                type="number"
                min="0"
                max="11.99"
                step="any"
                required
                value={values.inches}
                onChange={(event) => change("inches", event.target.value)}
              />
            </label>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="primary" type="submit">
            Calculate BMI
          </button>
          <button type="button" onClick={reset}>
            Reset
          </button>
        </div>
        <p className="fine-print">Changing units clears your measurements.</p>
      </form>
      <section className="panel result-panel" aria-live="polite">
        <p className="eyebrow">YOUR BMI RESULT</p>
        <output className="result-value">{result?.value ?? "—"}</output>
        <h2>{result?.category ?? "Enter measurements"}</h2>
        <p>{result ? "Adult reference range: 18.5–24.9." : ""}</p>
        <p className="fine-print" style={{ marginTop: 24 }}>
          For adults. BMI is a screening measure, not a diagnosis.
        </p>
      </section>
    </div>
  );
}

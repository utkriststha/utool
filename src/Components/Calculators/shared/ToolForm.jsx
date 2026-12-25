import useStored from "../../../hooks/useStored";
import { useState } from "react";

export default function ToolForm({
  title,
  description,
  fields,
  calculate,
  compact = false,
}) {
  const [values, setValues] = useStored(
    `utool.form.${title}`,
    Object.fromEntries(fields.map((f) => [f.name, f.value])),
    (value) =>
      value !== null &&
      typeof value === "object" &&
      fields.every(
        (f) =>
          typeof value[f.name] === typeof f.value &&
          (!f.options ||
            f.options.some(
              (option) =>
                (Array.isArray(option) ? option[0] : option) === value[f.name],
            )),
      ),
  );
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  return (
    <div className={compact ? "stack" : "form-layout"}>
      <form
        className="panel stack"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            setResult(calculate(values));
            setError("");
          } catch (err) {
            setError(err.message);
            setResult(null);
          }
        }}
      >
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        {fields
          .filter((f) => !f.show || f.show(values))
          .map((f) => (
            <label className="field" key={f.name}>
              {typeof f.label === "function" ? f.label(values) : f.label}
              {f.options ? (
                <select
                  value={values[f.name]}
                  onChange={(e) => {
                    setValues({ ...values, [f.name]: e.target.value });
                    setResult(null);
                    setError("");
                  }}
                >
                  {f.options.map((o) => (
                    <option
                      key={Array.isArray(o) ? o[0] : o}
                      value={Array.isArray(o) ? o[0] : o}
                    >
                      {Array.isArray(o) ? o[1] : o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type}
                  step={f.step ?? "any"}
                  min={f.min}
                  max={f.max}
                  maxLength={f.maxLength}
                  required
                  value={values[f.name]}
                  onChange={(e) => {
                    setValues({ ...values, [f.name]: e.target.value });
                    setResult(null);
                    setError("");
                  }}
                />
              )}
            </label>
          ))}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="primary">
            Calculate
          </button>
          <button
            type="button"
            onClick={() => {
              setValues(
                Object.fromEntries(fields.map((f) => [f.name, f.value])),
              );
              setResult(null);
              setError("");
            }}
          >
            Reset
          </button>
        </div>
      </form>
      <section
        className="panel result-panel stack"
        aria-live="polite"
        aria-label={`${title} results`}
      >
        <h2>Results</h2>
        {result ? (
          <dl className="result-list">
            {result.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>Enter your values and select Calculate.</p>
        )}
      </section>
    </div>
  );
}

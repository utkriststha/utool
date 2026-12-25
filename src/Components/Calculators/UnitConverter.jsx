import useStored from "../../hooks/useStored";
import { units, convertUnit, format } from "../../lib/converters";

export default function UnitConverter() {
  const [category, setCategory] = useStored(
    "utool.units.category",
    "length",
    (value) => Object.hasOwn(units, value),
  );
  const [from, setFrom] = useStored(
    "utool.units.from",
    Object.keys(units[category])[0],
    (value) => Object.hasOwn(units[category], value),
  );
  const [to, setTo] = useStored(
    "utool.units.to",
    category === "length" ? "foot" : Object.keys(units[category])[1],
    (value) => Object.hasOwn(units[category], value),
  );
  const [value, setValue] = useStored("utool.units.value", "1");
  let result, error;
  try {
    result = format(convertUnit(category, value, from, to));
  } catch (err) {
    error = err.message;
  }
  return (
    <div className="form-layout">
      <section className="panel stack">
        <label className="field">
          Measurement
          <select
            value={category}
            onChange={(e) => {
              const c = e.target.value;
              setCategory(c);
              setFrom(Object.keys(units[c])[0]);
              setTo(Object.keys(units[c])[1]);
            }}
          >
            {Object.keys(units).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Value
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <label className="field">
          From
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {Object.keys(units[category]).map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        >
          Swap units ⇄
        </button>
        <label className="field">
          To
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {Object.keys(units[category]).map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <p>
          KB–TB use powers of 1000; KiB–TiB use powers of 1024. US and imperial
          volume units are labelled separately.
        </p>
      </section>
      <section className="panel result-panel" aria-live="polite">
        <h2>Converted value</h2>
        {error ? (
          <p className="error">{error}</p>
        ) : (
          <>
            <output className="result-value">{result}</output>
            <p>{to}</p>
          </>
        )}
      </section>
    </div>
  );
}

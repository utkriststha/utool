import useStored from "../../hooks/useStored";
import { useEffect, useRef, useState } from "react";
import { FiRepeat } from "react-icons/fi";
import CurrencyList from "./data/currencyList";
import { fetchJson, readRates } from "../../lib/api";
import { convertAmount } from "../../lib/tools";

const currencies = Object.entries(CurrencyList);
export default function CurrencyConverter() {
  const [from, setFrom] = useStored("utool.currency.from", "AUD", (value) =>
    Object.hasOwn(CurrencyList, value),
  );
  const [to, setTo] = useStored("utool.currency.to", "NPR", (value) =>
    Object.hasOwn(CurrencyList, value),
  );
  const [amount, setAmount] = useStored("utool.currency.amount", "1");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  function invalidate() {
    request.current?.abort();
    setLoading(false);
    setResult(null);
    setError("");
  }
  async function submit(event) {
    event.preventDefault();
    invalidate();
    const controller = new AbortController();
    request.current = controller;
    try {
      convertAmount(amount, 1);
      if (from === to) {
        setResult({ value: Number(amount), rate: 1, updated: null });
        return;
      }
      setLoading(true);
      const data = readRates(
        await fetchJson(`https://open.er-api.com/v6/latest/${from}`, {
          signal: controller.signal,
        }),
        from,
      );
      const rate = data.rates[to];
      const value = convertAmount(amount, rate);
      if (!controller.signal.aborted)
        setResult({ value, rate, updated: data.updated });
    } catch (error) {
      if (!controller.signal.aborted)
        setError(
          error.name === "TimeoutError"
            ? "The request timed out. Please try again."
            : error.message === "Failed to fetch"
              ? "Could not load exchange rates. Check your connection and try again."
              : error.message,
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  function currencyField(label, value, setter) {
    return (
      <label className="field">
        {label}
        <select
          value={value}
          onChange={(event) => {
            invalidate();
            setter(event.target.value);
          }}
        >
          {currencies.map(([code, currency]) => (
            <option key={code} value={code}>
              {code} — {currency.currency_name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="form-layout">
      <form className="panel stack" onSubmit={submit}>
        <label className="field">
          Amount
          <input
            type="number"
            min="0"
            step="any"
            required
            value={amount}
            onChange={(event) => {
              invalidate();
              setAmount(event.target.value);
            }}
          />
        </label>
        {currencyField("From currency", from, setFrom)}
        <button
          type="button"
          onClick={() => {
            invalidate();
            setFrom(to);
            setTo(from);
          }}
        >
          <FiRepeat aria-hidden="true" /> Swap currencies
        </button>
        {currencyField("To currency", to, setTo)}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" type="submit" disabled={loading}>
          {loading ? "Fetching rates…" : "Convert currency"}
        </button>
      </form>
      <section
        className="panel result-panel"
        aria-live="polite"
        aria-busy={loading}
      >
        <p className="eyebrow">CONVERTED AMOUNT · {to}</p>
        <output className="result-value">
          {result
            ? new Intl.NumberFormat(undefined, {
                maximumFractionDigits: 4,
              }).format(result.value)
            : "—"}
        </output>
        <p>{result ? `1 ${from} = ${result.rate} ${to}` : ""}</p>
        {result?.updated && (
          <p className="fine-print" style={{ marginTop: 16 }}>
            Rate updated: {result.updated}
          </p>
        )}
        <p className="fine-print" style={{ marginTop: 24 }}>
          Indicative daily rates from{" "}
          <a
            href="https://www.exchangerate-api.com"
            target="_blank"
            rel="noreferrer"
          >
            ExchangeRate-API
          </a>
          . Your bank’s rates and fees may differ.
        </p>
      </section>
    </div>
  );
}

import useStored from "../../../hooks/useStored";
import { calculatorReducer, initialState } from "../../../lib/calculator";
import "./calculator.css";

const keys = [
  ["AC", "clear", null, "muted"],
  ["±", "sign", null, "muted"],
  ["⌫", "delete", null, "muted"],
  ["÷", "operator", "/", "operator"],
  ...["7", "8", "9"].map((value) => [value, "digit", value]),
  ["×", "operator", "*", "operator"],
  ...["4", "5", "6"].map((value) => [value, "digit", value]),
  ["−", "operator", "-", "operator"],
  ...["1", "2", "3"].map((value) => [value, "digit", value]),
  ["+", "operator", "+", "operator"],
  ["0", "digit", "0", "span-two"],
  [".", "digit", "."],
  ["=", "equals", null, "equals"],
];
const symbols = { "*": "×", "/": "÷", "-": "−", "+": "+" };

export default function Calculator() {
  const [state, setState] = useStored(
    "utool.calculator",
    initialState,
    (value) =>
      value !== null &&
      typeof value === "object" &&
      typeof value.current === "string" &&
      (value.previous === null || typeof value.previous === "string") &&
      [null, "+", "-", "*", "/"].includes(value.operator) &&
      typeof value.overwrite === "boolean",
  );
  function dispatch(action) {
    setState((previous) => calculatorReducer(previous, action));
  }
  function handleKey(event) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      (event.target.tagName === "BUTTON" &&
        (event.key === "Enter" || event.key === " "))
    )
      return;
    let action;
    if (/^[0-9.]$/.test(event.key))
      action = { type: "digit", value: event.key };
    else if ("+-*/".includes(event.key))
      action = { type: "operator", value: event.key };
    else if (event.key === "Enter" || event.key === "=")
      action = { type: "equals" };
    else if (event.key === "Backspace") action = { type: "delete" };
    else if (event.key === "Escape") action = { type: "clear" };
    if (action) {
      event.preventDefault();
      dispatch(action);
    }
  }
  return (
    <div className="calculator-layout">
      <section
        className="calculator"
        tabIndex={0}
        aria-label="Calculator. Use the buttons or your keyboard."
        onKeyDown={handleKey}
      >
        <div className="calculator-display">
          <span className="eyebrow">STANDARD</span>
          <div className="expression">
            {state.previous ?? "\u00a0"} {symbols[state.operator]}
          </div>
          <output aria-live="polite">{state.current}</output>
        </div>
        <div className="calculator-keys">
          {keys.map(([label, type, value, className]) => (
            <button
              key={label}
              className={className}
              aria-label={
                label === "⌫"
                  ? "Delete last digit"
                  : label === "±"
                    ? "Change sign"
                    : label === "AC"
                      ? "Clear all"
                      : label
              }
              onClick={() => dispatch({ type, value })}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
      <p className="calculator-help">
        <kbd>Enter</kbd> = &nbsp; <kbd>Backspace</kbd> delete &nbsp;{" "}
        <kbd>Esc</kbd> clear
      </p>
    </div>
  );
}

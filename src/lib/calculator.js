export const initialState = {
  current: "0",
  previous: null,
  operator: null,
  overwrite: true,
};

function evaluate(left, right, operator) {
  const a = Number(left),
    b = Number(right);
  const value =
    operator === "+"
      ? a + b
      : operator === "-"
        ? a - b
        : operator === "*"
          ? a * b
          : a / b;
  return Number.isFinite(value)
    ? String(Number(value.toPrecision(12)))
    : "Error";
}

export function calculatorReducer(state, { type, value }) {
  switch (type) {
    case "clear":
      return initialState;
    case "digit": {
      const current =
        state.overwrite || state.current === "Error" ? "0" : state.current;
      if (value === "." && current.includes(".")) return state;
      return {
        ...state,
        current:
          value === "."
            ? `${current}.`
            : current === "0"
              ? value
              : current + value,
        overwrite: false,
      };
    }
    case "delete":
      return {
        ...state,
        current: state.overwrite ? "0" : state.current.slice(0, -1) || "0",
        overwrite: false,
      };
    case "sign":
      return state.current === "Error" || Number(state.current) === 0
        ? state
        : { ...state, current: String(-Number(state.current)) };
    case "operator": {
      if (state.current === "Error") return state;
      const previous =
        state.operator && !state.overwrite
          ? evaluate(state.previous, state.current, state.operator)
          : state.current;
      if (previous === "Error") return { ...initialState, current: "Error" };
      return { current: previous, previous, operator: value, overwrite: true };
    }
    case "equals":
      if (!state.operator || state.overwrite) return state;
      return {
        ...initialState,
        current: evaluate(state.previous, state.current, state.operator),
      };
    default:
      return state;
  }
}

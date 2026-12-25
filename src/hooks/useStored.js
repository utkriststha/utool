import { useRef, useState } from "react";
import { readStored, writeStored } from "../lib/storage";

export default function useStored(key, fallback, validate) {
  const [state, setState] = useState(() => readStored(key, fallback, validate));
  const current = useRef(state);
  const [status, setStatus] = useState("");
  function save(update) {
    // Resolve consecutive functional updates immediately, without side effects
    // inside React's state updater (which StrictMode may invoke twice).
    const value =
      typeof update === "function" ? update(current.current) : update;
    current.current = value;
    setState(value);
    setStatus(writeStored(key, value));
  }
  return [state, save, status];
}

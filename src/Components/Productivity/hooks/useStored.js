import { useState } from "react";

export default function useStored(key, fallback, validate) {
  const [state, setState] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return validate(value) ? value : fallback;
    } catch {
      return fallback;
    }
  });
  const [status, setStatus] = useState("");
  function save(value) {
    setState(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStatus("Saved in this browser.");
    } catch {
      setStatus(
        "Could not save in this browser. Keep a copy before closing this page.",
      );
    }
  }
  return [state, save, status];
}

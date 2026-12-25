import { useEffect, useRef, useState } from "react";

export default function useElapsed(limit = Infinity) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const start = useRef(0);
  const accumulated = useRef(0);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const next = Math.min(
        limit,
        accumulated.current + performance.now() - start.current,
      );
      setElapsed(next);
      if (next >= limit) {
        accumulated.current = limit;
        setRunning(false);
      }
    };
    const interval = setInterval(tick, 50);
    return () => clearInterval(interval);
  }, [running, limit]);
  function pause() {
    if (running) accumulated.current += performance.now() - start.current;
    setElapsed(accumulated.current);
    setRunning(false);
  }
  return {
    elapsed,
    running,
    start() {
      if (!running) {
        start.current = performance.now();
        setRunning(true);
      }
    },
    pause,
    reset() {
      accumulated.current = 0;
      setElapsed(0);
      setRunning(false);
    },
  };
}

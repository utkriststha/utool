import { useState } from "react";
import { formatDuration } from "../../lib/productivity";
import useElapsed from "./hooks/useElapsed";
import Timer from "./shared/Timer";
import "./productivity.css";

export default function StopwatchCountdown() {
  const timer = useElapsed();
  const [laps, setLaps] = useState([]);
  return (
    <div className="form-layout">
      <section className="panel stack">
        <h2>Stopwatch</h2>
        <div className="timer-display" role="timer">
          {formatDuration(timer.elapsed, true)}
        </div>
        <div className="actions">
          <button
            className="primary"
            onClick={timer.running ? timer.pause : timer.start}
          >
            {timer.running ? "Pause" : "Start"}
          </button>
          <button
            disabled={!timer.running}
            onClick={() => setLaps([...laps, timer.elapsed])}
          >
            Lap
          </button>
          <button
            onClick={() => {
              timer.reset();
              setLaps([]);
            }}
          >
            Reset
          </button>
        </div>
        <ol className="lap-list">
          {laps.map((lap, i) => (
            <li key={i}>{formatDuration(lap, true)}</li>
          ))}
        </ol>
      </section>
      <div className="stack">
        <Timer countdown />
      </div>
    </div>
  );
}

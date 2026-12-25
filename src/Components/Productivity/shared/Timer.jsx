import useStored from "../../../hooks/useStored";
import { useState } from "react";
import { formatDuration } from "../../../lib/productivity";
import useElapsed from "../hooks/useElapsed";

export default function Timer({ pomodoro = false, countdown = false }) {
  const [minutes, setMinutes] = useStored(
    `utool.${pomodoro ? "pomodoro" : "countdown"}.minutes`,
    pomodoro ? "25" : "5",
  );
  const [duration, setDuration] = useState(() => Number(minutes) * 60000);
  const timer = useElapsed(duration);
  const finished = duration > 0 && timer.elapsed >= duration;
  const valid =
    Number.isFinite(Number(minutes)) &&
    Number(minutes) > 0 &&
    Number(minutes) <= 1440;
  function reset(value = minutes) {
    timer.reset();
    setDuration(Number(value) * 60000);
  }
  return (
    <section className="panel stack">
      {pomodoro && (
        <div className="actions">
          {[
            ["Focus", 25],
            ["Short break", 5],
            ["Long break", 15],
          ].map(([label, value]) => (
            <button
              key={label}
              onClick={() => {
                setMinutes(String(value));
                reset(value);
              }}
            >
              {label} · {value}m
            </button>
          ))}
        </div>
      )}
      {countdown && <h2>Countdown</h2>}
      <div className="timer-display" role="timer">
        {formatDuration(
          valid
            ? Math.ceil(Math.max(0, duration - timer.elapsed) / 1000) * 1000
            : 0,
        )}
      </div>
      <label className="field">
        Duration in minutes
        <input
          type="number"
          min="0.01"
          max="1440"
          step="any"
          value={minutes}
          disabled={timer.running || timer.elapsed > 0}
          onChange={(e) => {
            setMinutes(e.target.value);
            setDuration(Number(e.target.value) * 60000);
          }}
        />
      </label>
      {/* <p role="status">{finished ? (pomodoro ? 'Session complete. Choose your next focus or break.' : 'Time is up!') : timer.running ? 'Timer running' : 'Ready when you are.'}</p> */}
      {!valid && (
        <p className="error">
          Enter a duration greater than 0 and at most 1,440 minutes.
        </p>
      )}
      <div className="actions">
        <button
          className="primary"
          disabled={!valid || finished}
          onClick={timer.running ? timer.pause : timer.start}
        >
          {timer.running ? "Pause" : timer.elapsed ? "Resume" : "Start"}
        </button>
        <button onClick={() => reset()}>Reset</button>
      </div>
      {/* <p>The timer continues while you use other tools. Keep this page open.</p> */}
    </section>
  );
}

import useStored from "../../hooks/useStored";
import { breathingPhase } from "../../lib/productivity";
import useElapsed from "./hooks/useElapsed";
import "./productivity.css";

export default function BreathingTimer() {
  const [pattern, setPattern] = useStored(
    "utool.breathing.pattern",
    "box",
    (value) => ["box", "478"].includes(value),
  );
  const timer = useElapsed();
  const phase = breathingPhase(timer.elapsed / 1000, pattern);
  return (
    <section className="panel stack breathing-tool">
      <label className="field">
        Pattern
        <select
          value={pattern}
          onChange={(e) => {
            timer.reset();
            setPattern(e.target.value);
          }}
        >
          <option value="box">Box breathing · 4–4–4–4</option>
          <option value="478">4–7–8 breathing</option>
        </select>
      </label>
      <div
        className={`breathing-orb ${timer.running ? phase.name.toLowerCase() : ""}`}
      >
        <strong>{timer.running || timer.elapsed ? phase.name : "Ready"}</strong>
        <span>{phase.remaining}s</span>
      </div>
      <p role="status">
        {timer.running
          ? `${phase.name} gently`
          : "Breathe at a comfortable pace."}{" "}
        · Cycle {phase.cycle}
      </p>
      <div className="actions">
        <button
          className="primary"
          onClick={timer.running ? timer.pause : timer.start}
        >
          {timer.running ? "Pause" : "Start"}
        </button>
        <button onClick={timer.reset}>Reset</button>
      </div>
      <p>
        Follow the prompts without forcing your breath. Stop if you feel
        uncomfortable.
      </p>
    </section>
  );
}

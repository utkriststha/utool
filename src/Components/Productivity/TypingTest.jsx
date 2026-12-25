import { useState } from "react";
import { typingStats } from "../../lib/productivity";
import useElapsed from "./hooks/useElapsed";
import "./productivity.css";

const passage =
  "Small steps can lead to great progress. Take a quiet moment to focus on the task in front of you. Practice with patience, find your rhythm, and let each new day bring a chance to learn something useful.";
export default function TypingTest() {
  const [input, setInput] = useState("");
  const [finished, setFinished] = useState(false);
  const timer = useElapsed(60000);
  const expired = timer.elapsed >= 60000;
  const stats = typingStats(input, passage, Math.min(timer.elapsed, 60000));
  return (
    <section className="panel stack">
      <p>
        Type the passage below. Your 60-second test starts with the first
        character.
      </p>
      <p className="typing-passage">{passage}</p>
      <label className="field">
        Type here
        <textarea
          rows="5"
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          value={input}
          disabled={finished || expired}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          onChange={(e) => {
            if (!timer.running && !finished) timer.start();
            setInput(e.target.value);
            if (e.target.value.length >= passage.length) {
              timer.pause();
              setFinished(true);
            }
          }}
        />
      </label>
      <div className="typing-stats">
        <span>
          <strong>{stats.wpm}</strong> WPM
        </span>
        <span>
          <strong>{stats.accuracy}%</strong> accuracy
        </span>
        <span>
          <strong>{Math.max(0, 60 - Math.floor(timer.elapsed / 1000))}s</strong>{" "}
          left
        </span>
      </div>
      <p role="status">
        {finished || expired
          ? "Test complete."
          : "WPM uses correctly typed characters, with five characters per word."}
      </p>
      <button
        onClick={() => {
          timer.reset();
          setInput("");
          setFinished(false);
        }}
      >
        Restart test
      </button>
    </section>
  );
}

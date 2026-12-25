import useStored from "./hooks/useStored";
import "./productivity.css";

export default function Scratchpad() {
  const [text, setText, status] = useStored(
    "utool.scratchpad",
    "",
    (v) => typeof v === "string",
  );
  return (
    <section className="panel stack">
      <label className="field">
        Your notes
        <textarea
          rows="16"
          placeholder="Write something to remember…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <p role="status">
        {status} {text.length} characters.
      </p>
      <p>
        Notes stay on this device and browser. Clearing site data removes them.
      </p>
    </section>
  );
}

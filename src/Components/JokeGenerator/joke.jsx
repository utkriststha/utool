import { useEffect, useRef, useState } from "react";
import { fetchJson, readJoke } from "../../lib/api";
import "./joke.css";

function JokeCard({ kind, title }) {
  const [joke, setJoke] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  async function generate() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    try {
      const data = await fetchJson(
        kind === "dad"
          ? "https://icanhazdadjoke.com/"
          : "https://v2.jokeapi.dev/joke/Programming?safe-mode",
        { signal: controller.signal, headers: { Accept: "application/json" } },
      );
      const text = readJoke(data, kind);
      if (!controller.signal.aborted) setJoke(text);
    } catch (error) {
      if (!controller.signal.aborted)
        setError(
          error.name === "TimeoutError"
            ? "That took too long. Please try again."
            : "Could not load a joke. Please try again.",
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  return (
    <section className="panel joke-card">
      <h2>{title}</h2>
      <div className="joke-text" aria-live="polite" aria-busy={loading}>
        {joke || "Press Generate to get a joke."}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={loading} onClick={generate}>
        {loading ? "Finding a joke…" : joke ? "Another joke" : "Generate"}
      </button>
    </section>
  );
}

export default function Joke() {
  return (
    <div className="form-layout">
      <JokeCard
        kind="dad"
        title="Dad jokes"
      />
      <JokeCard
        kind="geek"
        title="Geek jokes"
      />
    </div>
  );
}

import useStored from "../../hooks/useStored";
import { useEffect, useRef, useState } from "react";

export default function MediaTools({ active = true }) {
  const [mode, setMode] = useStored("utool.media.mode", "screen", (value) =>
    ["screen", "webcam", "mic"].includes(value),
  );
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [recording, setRecording] = useState(null);
  const [level, setLevel] = useState(0);
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (!active) {
      setCapturing(false);
      setBusy(false);
      setLevel(0);
      setStatus("Stopped.");
    }
  }
  const video = useRef(null);
  const session = useRef({});
  const request = useRef(0);
  const recordingUrl = useRef("");

  function release() {
    const current = session.current;
    session.current = {};
    clearInterval(current.interval);
    if (current.recorder?.state === "recording") current.recorder.stop();
    current.stream?.getTracks().forEach((track) => track.stop());
    current.context?.close().catch(() => {});
    if (video.current) video.current.srcObject = null;
  }
  function stop() {
    request.current += 1;
    release();
    setCapturing(false);
    setBusy(false);
    setLevel(0);
    setStatus("Stopped.");
  }
  useEffect(() => {
    if (!active) {
      request.current += 1;
      const current = session.current;
      session.current = {};
      clearInterval(current.interval);
      if (current.recorder?.state === "recording") current.recorder.stop();
      current.stream?.getTracks().forEach((track) => track.stop());
      current.context?.close().catch(() => {});
    }
  }, [active]);
  useEffect(
    () => () => {
      request.current += 1;
      const current = session.current;
      clearInterval(current.interval);
      if (current.recorder) {
        current.recorder.onstop = null;
        if (current.recorder.state === "recording") current.recorder.stop();
      }
      current.stream?.getTracks().forEach((track) => track.stop());
      current.context?.close().catch(() => {});
      URL.revokeObjectURL(recordingUrl.current);
    },
    [],
  );

  async function start() {
    const token = ++request.current;
    setBusy(true);
    setStatus("Waiting for browser permission…");
    try {
      if (!navigator.mediaDevices)
        throw new Error(
          "Media capture requires HTTPS or localhost and a supported browser.",
        );
      if (
        mode === "screen" &&
        (!navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder)
      )
        throw new Error(
          "Screen recording is unavailable in this browser. Try a desktop browser.",
        );
      if (mode !== "screen" && !navigator.mediaDevices.getUserMedia)
        throw new Error(
          "Camera and microphone testing are unavailable in this browser.",
        );
      const stream =
        mode === "screen"
          ? await navigator.mediaDevices.getDisplayMedia({
              video: true,
              audio: true,
            })
          : await navigator.mediaDevices.getUserMedia({
              video: mode === "webcam",
              audio: mode === "mic",
            });
      if (token !== request.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      session.current = { stream };
      stream
        .getTracks()
        .forEach((track) =>
          track.addEventListener("ended", stop, { once: true }),
        );
      if (mode !== "mic" && video.current) {
        video.current.srcObject = stream;
        await video.current.play();
      }
      if (token !== request.current) return;
      if (mode === "screen") {
        const recorder = new MediaRecorder(stream);
        const chunks = [];
        recorder.ondataavailable = (event) => {
          if (event.data.size) chunks.push(event.data);
        };
        recorder.onstop = () => {
          URL.revokeObjectURL(recordingUrl.current);
          const type = recorder.mimeType || chunks[0]?.type || "video/webm";
          const url = URL.createObjectURL(new Blob(chunks, { type }));
          recordingUrl.current = url;
          setRecording({
            url,
            extension: type.includes("mp4") ? "mp4" : "webm",
          });
        };
        session.current.recorder = recorder;
        recorder.start(1000);
      } else if (mode === "mic") {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext)
          throw new Error(
            "Microphone metering is unavailable in this browser.",
          );
        const context = new AudioContext();
        session.current.context = context;
        await context.resume();
        if (token !== request.current) return;
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        context.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        session.current.interval = setInterval(() => {
          analyser.getByteTimeDomainData(data);
          const rms = Math.sqrt(
            data.reduce((sum, n) => sum + ((n - 128) / 128) ** 2, 0) /
              data.length,
          );
          setLevel(Math.min(100, Math.round(rms * 300)));
        }, 100);
      }
      setCapturing(true);
      setStatus(
        mode === "screen"
          ? "Recording. Stop to create your download."
          : mode === "mic"
            ? "Microphone active. Speak to see the level change."
            : "Camera active.",
      );
    } catch (error) {
      if (token === request.current) {
        release();
        setCapturing(false);
        setStatus(
          error.name === "NotAllowedError"
            ? "Permission was denied or the chooser was cancelled. You can try again."
            : error.name === "NotFoundError"
              ? "No suitable camera or microphone was found."
              : error.message || "Could not start capture.",
        );
      }
    } finally {
      if (token === request.current) setBusy(false);
    }
  }
  return (
    <section className="panel stack">
      <label className="field">
        Tool
        <select
          value={mode}
          disabled={capturing || busy}
          onChange={(e) => {
            setMode(e.target.value);
            setStatus("");
          }}
        >
          <option value="screen">Screen recorder</option>
          <option value="mic">Microphone test</option>
          <option value="webcam">Webcam test</option>
        </select>
      </label>
      <p>
        {mode === "screen"
          ? "Choose a screen, window, or tab. Audio is included only when the browser offers it and you select it."
          : mode === "mic"
            ? "Check your input level without playing it back through your speakers."
            : "Preview your webcam locally."}{" "}
        Nothing is uploaded.
      </p>
      <div className="actions">
        <button
          className="primary"
          disabled={busy || capturing}
          onClick={start}
        >
          {busy
            ? "Waiting…"
            : mode === "screen"
              ? "Start recording"
              : "Start test"}
        </button>
        <button disabled={!busy && !capturing} onClick={stop}>
          Stop
        </button>
      </div>
      <p role="status">{status}</p>
      <video
        ref={video}
        autoPlay
        muted
        playsInline
        hidden={mode === "mic" || !capturing}
        className="media-preview"
      />
      {mode === "mic" && (
        <label className="field">
          Microphone level: {level}%<meter min="0" max="100" value={level} />
        </label>
      )}
      {recording && (
        <div className="stack">
          <h2>Last recording</h2>
          <video controls src={recording.url} className="media-preview" />
          <a
            href={recording.url}
            download={`utool-recording.${recording.extension}`}
          >
            Download recording
          </a>
          <p>
            Download before closing this page. A new recording replaces this
            preview.
          </p>
        </div>
      )}
      <p>
        Capture stops when you switch tools. Your browser will ask permission
        when you start.
      </p>
    </section>
  );
}

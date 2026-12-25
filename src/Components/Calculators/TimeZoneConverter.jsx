import useStored from "../../hooks/useStored";
import { useEffect, useState } from "react";
import { zonedInstant, displayTime } from "../../lib/converters";
import { today } from "./shared/today";

const defaultZones = [
  "UTC",
  "Australia/Sydney",
  "America/New_York",
  "Europe/London",
  "Asia/Tokyo",
  "Asia/Kathmandu",
];
const zones = [
  ...new Set([
    ...defaultZones,
    ...(typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : []),
  ]),
].sort();
function ZoneSelect({ label, value, onChange }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {zones.map((zone) => (
          <option key={zone}>{zone}</option>
        ))}
      </select>
    </label>
  );
}
export default function TimeZoneConverter() {
  const [now, setNow] = useState(() => new Date());
  const [local, setLocal] = useStored(
    "utool.timezone.local",
    `${today()}T12:00`,
  );
  const [from, setFrom] = useStored(
    "utool.timezone.from",
    "Australia/Sydney",
    (value) => zones.includes(value),
  );
  const [to, setTo] = useStored("utool.timezone.to", "Europe/London", (value) =>
    zones.includes(value),
  );
  const [occurrence, setOccurrence] = useStored(
    "utool.timezone.occurrence",
    "earlier",
    (value) => ["earlier", "later"].includes(value),
  );
  const [worldZones, setWorldZones] = useStored(
    "utool.timezone.worldZones",
    defaultZones,
    (value) =>
      Array.isArray(value) &&
      value.every((zone) => zones.includes(zone)) &&
      new Set(value).size === value.length,
  );
  const [newZone, setNewZone] = useStored(
    "utool.timezone.newZone",
    "Asia/Tokyo",
    (value) => zones.includes(value),
  );
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  let result, error;
  try {
    result = zonedInstant(local, from, occurrence);
  } catch (err) {
    error = err.message;
  }
  return (
    <div className="stack">
      <div className="form-layout">
        <section className="panel stack">
          <h2>Time Zone Converter</h2>
          <label className="field">
            Date & time in source zone
            <input
              type="datetime-local"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
            />
          </label>
          <ZoneSelect label="From time zone" value={from} onChange={setFrom} />
          <ZoneSelect label="To time zone" value={to} onChange={setTo} />
          <label className="field">
            When clocks repeat a time
            <select
              value={occurrence}
              onChange={(e) => setOccurrence(e.target.value)}
            >
              <option value="earlier">Use earlier occurrence</option>
              <option value="later">Use later occurrence</option>
            </select>
          </label>
          <p>
            Daylight saving is handled for the selected date using your
            browser’s time zone database.
          </p>
        </section>
        <section className="panel result-panel stack" aria-live="polite">
          <h2>Converted date & time</h2>
          {error ? (
            <p className="error">{error}</p>
          ) : (
            <>
              <output className="time-result">
                {displayTime(result.date, to)}
              </output>
              <p>{to}</p>
              <p>Source: {displayTime(result.date, from)}</p>
              {result.ambiguous && (
                <p>
                  This source time occurs twice. Showing the {occurrence}{" "}
                  occurrence.
                </p>
              )}
            </>
          )}
        </section>
      </div>
      <section className="panel stack">
        <h2>World Clock</h2>
        <div className="field-row clock-controls">
          <ZoneSelect
            label="Add a time zone"
            value={newZone}
            onChange={setNewZone}
          />
          <button
            onClick={() =>
              setWorldZones([...new Set([...worldZones, newZone])])
            }
          >
            Add clock
          </button>
        </div>
        <div className="world-clocks">
          {worldZones.map((zone) => (
            <article className="clock" key={zone}>
              <h3>{zone.replaceAll("_", " ")}</h3>
              <time dateTime={now.toISOString()}>{displayTime(now, zone)}</time>
              <button
                className="clock-remove"
                aria-label={`Remove ${zone} clock`}
                onClick={() =>
                  setWorldZones(worldZones.filter((z) => z !== zone))
                }
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

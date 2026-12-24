export async function fetchJson(url, { signal, ...options } = {}) {
  const response = await fetch(url, {
    ...options,
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(12000)])
      : AbortSignal.timeout(12000),
  });
  if (!response.ok)
    throw new Error("The service is unavailable. Please try again.");
  return response.json();
}

export function readRates(data, base) {
  if (
    data.result !== "success" ||
    data.base_code !== base ||
    !data.rates ||
    !data.time_last_update_utc
  ) {
    throw new Error(
      "The rate provider returned an unexpected response. Please try again.",
    );
  }
  return { rates: data.rates, updated: data.time_last_update_utc };
}

export function readJoke(data, kind) {
  const joke =
    kind === "dad"
      ? data.joke
      : data.type === "twopart"
        ? `${data.setup}\n\n${data.delivery}`
        : data.joke;
  if (
    data.error ||
    typeof joke !== "string" ||
    !joke.trim() ||
    (data.type === "twopart" &&
      (typeof data.setup !== "string" || typeof data.delivery !== "string"))
  ) {
    throw new Error("No joke was returned. Please try again.");
  }
  return joke;
}

// Fetch JSON from a public, keyless API and cache it in localStorage so
// repeat visits don't burn GitHub's 60 req/hour unauthenticated limit.
// Storage failures (private mode, blocked site data) just skip the cache.

export async function cachedJSON(url, ttlMs = 60 * 60 * 1000) {
  const key = "cache:" + url;
  try {
    const hit = JSON.parse(localStorage.getItem(key));
    if (hit && Date.now() - hit.at < ttlMs) return hit.data;
  } catch (e) {
    /* no cache available */
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();

  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch (e) {
    /* no cache available */
  }
  return data;
}
